"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Listing, initialListings, ChatMessage, initialMessages, Order, initialOrders } from "@/lib/MockData";

interface User {
    name: string;
    email: string;
    isLoggedIn: boolean;
}

interface AppContextType {
    user: User | null;
    listings: Listing[];
    favorites: string[];
    messages: ChatMessage[];
    orders: Order[];
    login: (email: string, name: string) => void;
    logout: () => void;
    toggleFavorite: (id: string) => void;
    addListing: (listing: Listing) => void;
    sendMessage: (content: string, sender?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [listings, setListings] = useState<Listing[]>(initialListings);
    const [favorites, setFavorites] = useState<string[]>(["r1", "r2"]);
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [orders, setOrders] = useState<Order[]>(initialOrders);

    // Initialize from localStorage
    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        const savedListings = localStorage.getItem("userListings");
        const savedFavorites = localStorage.getItem("favorites");
        const savedMessages = localStorage.getItem("messages");

        if (savedUser) setUser(JSON.parse(savedUser));
        if (savedListings) {
            const parsed = JSON.parse(savedListings);
            setListings([...initialListings, ...parsed]);
        }
        if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
        if (savedMessages) setMessages(JSON.parse(savedMessages));
    }, []);

    const login = (email: string, name: string) => {
        const newUser = { email, name, isLoggedIn: true };
        setUser(newUser);
        localStorage.setItem("user", JSON.stringify(newUser));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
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
            // Only save user-added listings to localStorage to avoid duplicates of initial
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
            listings,
            favorites,
            messages,
            orders,
            login,
            logout,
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
