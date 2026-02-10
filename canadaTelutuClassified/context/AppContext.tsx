"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Listing, initialListings, ChatMessage, initialMessages, Order, initialOrders } from "@/lib/MockData";
import { supabase } from "@/lib/supabase";
import { getCategoriesTree, CategoryDto } from "@/lib/db/categories";
import { getLocations, Province } from "@/lib/db/locations";
import { ChatRoom, ChatMessage as DbChatMessage, sendChatMessage } from "@/lib/db/chat";
import { User, Session } from "@supabase/supabase-js";

interface DialogState {
    isOpen: boolean;
    title: string;
    message: string;
    type: 'alert' | 'confirm';
    onConfirm: () => void;
    onCancel: () => void;
}

interface AppContextType {
    user: User | null;
    session: Session | null;
    categories: CategoryDto[];
    locations: Province[];
    listings: Listing[];
    favorites: string[];
    messages: ChatMessage[];
    conversations: ChatRoom[];
    orders: Order[];
    signOut: () => Promise<void>;
    toggleFavorite: (id: string) => void;
    addListing: (listing: Listing) => void;
    sendMessage: (roomId: string, content: string) => Promise<void>;
    refreshConversations: () => Promise<void>;
    deleteListing: (id: string) => Promise<void>;
    refreshListings: () => Promise<void>;
    isLoadingCategories: boolean;
    dialog: DialogState;
    showAlert: (title: string, message: string) => void;
    showConfirm: (title: string, message: string, onConfirm: () => void, onCancel?: () => void) => void;
    closeDialog: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [categories, setCategories] = useState<CategoryDto[]>([]);
    const [locations, setLocations] = useState<Province[]>([]);
    const [listings, setListings] = useState<Listing[]>(initialListings);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [conversations, setConversations] = useState<ChatRoom[]>([]);
    const [orders, setOrders] = useState<Order[]>(initialOrders);
    const [isLoadingCategories, setIsLoadingCategories] = useState(true);

    const [dialog, setDialog] = useState<DialogState>({
        isOpen: false,
        title: '',
        message: '',
        type: 'alert',
        onConfirm: () => { },
        onCancel: () => { }
    });

    const closeDialog = () => setDialog(prev => ({ ...prev, isOpen: false }));

    const showAlert = (title: string, message: string) => {
        setDialog({
            isOpen: true,
            title,
            message,
            type: 'alert',
            onConfirm: closeDialog,
            onCancel: closeDialog
        });
    };

    const showConfirm = (title: string, message: string, onConfirm: () => void, onCancel?: () => void) => {
        setDialog({
            isOpen: true,
            title,
            message,
            type: 'confirm',
            onConfirm: () => {
                onConfirm();
                closeDialog();
            },
            onCancel: () => {
                onCancel?.();
                closeDialog();
            }
        });
    };

    // Authenticated state
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Fetch real listings from Supabase
    const fetchListings = async () => {
        try {
            const { data, error } = await supabase
                .from('listings')
                .select(`
                    *
                `)
                .eq('status', 'active')
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Transform DB data to UI Listing format
            const transformed: Listing[] = data.map(item => {
                const priceStr = item.price_type === 'amount' ? `$${item.price}` :
                    item.price_type === 'free' ? 'Free' :
                        item.price_type === 'contact' ? 'Please Contact' : 'Swap/Trade';

                return {
                    id: item.id,
                    image: item.images?.[0] || "",
                    price: priceStr,
                    time: item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A',
                    title: item.title,
                    description: item.description,
                    location: `${item.city || "Unknown"}, ${item.province_code || ""}`,
                    province_code: item.province_code || undefined,
                    address: item.address,
                    category: item.sub_category_label || item.category_id || "Other",
                    badge: item.boost_plan === 'premium' ? 'FEATURED' : undefined,
                    actionType: item.category_id === 'jobs' ? 'Apply Now' : 'Contact Seller',
                    user_id: item.user_id || undefined,
                    phone: item.contact_phone || undefined,
                    seller: {
                        id: item.user_id || undefined,
                        name: item.contact_name || 'User',
                        initials: (item.contact_name || 'U')[0].toUpperCase(),
                        memberSince: item.created_at ? new Date(item.created_at).getFullYear().toString() : '',
                        rating: '',
                        reviews: '',
                        responseTime: ''
                    }
                };
            });

            setListings(transformed);
        } catch (err) {
            console.error("Error fetching listings:", err);
        }
    };

    useEffect(() => {
        fetchListings();
    }, [user]); // Re-fetch when user logs in/out to handle RLS/session correctly

    // Fetch Categories and Locations
    useEffect(() => {
        setIsLoadingCategories(true);
        Promise.all([
            getCategoriesTree().then(data => setCategories(data)),
            getLocations().then(data => setLocations(data))
        ])
            .catch(err => console.error("Failed to fetch initial data:", err))
            .finally(() => setIsLoadingCategories(false));
    }, []);

    // Fetch and Subscribe to Conversations
    const fetchConversations = async () => {
        if (!user) return;
        const { getChatRooms } = await import("@/lib/db/chat");
        try {
            const rooms = await getChatRooms(user.id);
            setConversations(rooms);
        } catch (err) {
            console.error("Error fetching conversations:", err);
        }
    };

    useEffect(() => {
        if (user) {
            fetchConversations();

            // Subscribe to room updates
            const channel = supabase
                .channel('chat_rooms_updates')
                .on('postgres_changes', {
                    event: '*',
                    schema: 'public',
                    table: 'chat_rooms'
                }, () => {
                    fetchConversations();
                })
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        }
    }, [user]);

    const refreshConversations = async () => {
        await fetchConversations();
    };

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    const toggleFavorite = (id: string) => {
        setFavorites(prev => {
            const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
            localStorage.setItem("favorites", JSON.stringify(next));
            return next;
        });
    };

    // Updated addListing to trigger a re-fetch or just update local state
    const addListing = (listing: Listing) => {
        setListings(prev => [listing, ...prev]);
        // Explicitly re-fetch to ensure sync with DB if needed
        fetchListings();
    };

    // Updated sendMessage to use Supabase
    const sendMessage = async (roomId: string, content: string) => {
        if (!user) return;
        try {
            await sendChatMessage(roomId, user.id, content);
        } catch (err) {
            console.error("Error sending message:", err);
        }
    };

    const deleteListing = async (id: string) => {
        try {
            const { error } = await supabase
                .from('listings')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchListings();
        } catch (err) {
            console.error("Error deleting listing:", err);
            throw err;
        }
    };

    return (
        <AppContext.Provider value={{
            user,
            session,
            categories,
            locations,
            listings,
            favorites,
            messages,
            conversations,
            orders,
            signOut,
            toggleFavorite,
            addListing,
            sendMessage,
            refreshConversations,
            deleteListing,
            refreshListings: fetchListings,
            isLoadingCategories,
            dialog,
            showAlert,
            showConfirm,
            closeDialog
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error("useAppContext must be used within an AppProvider");
    }
    return context;
}
