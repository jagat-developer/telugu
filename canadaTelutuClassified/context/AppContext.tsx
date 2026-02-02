"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Listing, initialListings, ChatMessage, initialMessages, Order, initialOrders } from "@/lib/MockData";
import { supabase } from "@/lib/supabase";
import { getCategoriesTree, CategoryDto } from "@/lib/db/categories";
import { User, Session } from "@supabase/supabase-js";

interface AppContextType {
    user: User | null;
    session: Session | null;
    categories: CategoryDto[];
    listings: Listing[];
    favorites: string[];
    messages: ChatMessage[];
    orders: Order[];
    signOut: () => Promise<void>;
    toggleFavorite: (id: string) => void;
    addListing: (listing: Listing) => void;
    sendMessage: (content: string, sender?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [categories, setCategories] = useState<CategoryDto[]>([]);
    const [listings, setListings] = useState<Listing[]>(initialListings);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [orders, setOrders] = useState<Order[]>(initialOrders);

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Initialize from localStorage for non-auth state
    useEffect(() => {
        const savedListings = localStorage.getItem("userListings");
        const savedFavorites = localStorage.getItem("favorites");
        const savedMessages = localStorage.getItem("messages");

        if (savedListings) {
            const parsed = JSON.parse(savedListings);
            setListings([...initialListings, ...parsed]);
        }
        if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
        if (savedMessages) setMessages(JSON.parse(savedMessages));
    }, []);

    // Fetch Categories from Supabase
    useEffect(() => {
        getCategoriesTree()
            .then(data => setCategories(data))
            .catch(err => console.error("Failed to fetch categories:", err));
    }, []);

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

    const addListing = (listing: Listing) => {
        setListings(prev => {
            const newest = [listing, ...prev];
            const userAdded = newest.filter(l => !initialListings.find(il => il.id === l.id));
            localStorage.setItem("userListings", JSON.stringify(userAdded));
            return newest;
        });
    };

    const sendMessage = (content: string, sender: string = "Me") => {
        const newMessage: ChatMessage = {
            id: Date.now().toString(),
            sender: sender,
            message: content,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            avatar: sender[0].toUpperCase()
        };

        setMessages(prev => {
            const updated = [newMessage, ...prev];
            localStorage.setItem("messages", JSON.stringify(updated));
            return updated;
        });
    };

    return (
        <AppContext.Provider value={{
            user,
            session,
            categories,
            listings,
            favorites,
            messages,
            orders,
            signOut,
            toggleFavorite,
            addListing,
            sendMessage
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
