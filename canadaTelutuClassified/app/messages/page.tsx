"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppContext } from "@/context/AppContext";
import Link from "next/link";
import styles from "./Messages.module.css";

export default function MessagesPage() {
    const { conversations, user, refreshConversations } = useAppContext();
    const [loading, setLoading] = useState(true);
    const [activeSubTab, setActiveSubTab] = useState<"inbound" | "outbound">("inbound");

    useEffect(() => {
        if (user) {
            refreshConversations().finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [user]);

    if (!user) {
        return (
            <div className={styles.container} style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <h2>Please login to see your messages</h2>
                    <Link href="/login" className="btn-primary" style={{ marginTop: '20px', display: 'inline-block' }}>Login</Link>
                </div>
            </div>
        );
    }

    // Filter conversations
    // Inbound: The user is the owner of the listing (seller)
    // Outbound: The user is the one who initiated the chat (buyer)
    const filteredConversations = conversations.filter(room => {
        const isOwner = room.seller_id === user.id;
        return activeSubTab === "inbound" ? isOwner : !isOwner;
    });

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <header className={styles.header}>
                    <h1>Messages</h1>
                    <p>Manage your conversations with buyers and sellers</p>
                </header>

                <div className={styles.subTabs}>
                    <button
                        className={activeSubTab === "inbound" ? styles.activeSubTab : styles.subTab}
                        onClick={() => setActiveSubTab("inbound")}
                    >
                        My Listings
                    </button>
                    <button
                        className={activeSubTab === "outbound" ? styles.activeSubTab : styles.subTab}
                        onClick={() => setActiveSubTab("outbound")}
                    >
                        My Enquiries
                    </button>
                </div>

                {loading ? (
                    <div className={styles.loading}>Loading your conversations...</div>
                ) : filteredConversations.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>💬</div>
                        <h3>{activeSubTab === "inbound" ? "No inquiries yet" : "No enquiries sent yet"}</h3>
                        <p>
                            {activeSubTab === "inbound"
                                ? "When someone contacts you about your ads, they will appear here."
                                : "Browse listings and contact sellers to start a conversation."}
                        </p>
                        {activeSubTab === "outbound" && (
                            <Link href="/buy-sell" className="btn-secondary" style={{ marginTop: '20px' }}>Browse Listings</Link>
                        )}
                    </div>
                ) : (
                    <div className={styles.conversationList}>
                        {filteredConversations.map((room) => (
                            <Link
                                key={room.id}
                                href={`/chat?id=${room.listing_id}&room=${room.id}`}
                                className={styles.conversationItem}
                            >
                                <div className={styles.avatar}>
                                    {room.other_party?.avatar_url ? (
                                        <img src={room.other_party.avatar_url} alt="Profile" />
                                    ) : (
                                        <span>{room.other_party?.full_name?.[0]?.toUpperCase() || "U"}</span>
                                    )}
                                </div>
                                <div className={styles.content}>
                                    <div className={styles.topRow}>
                                        <span className={styles.userName}>{room.other_party?.full_name || "User"}</span>
                                        <span className={styles.time}>
                                            {room.last_message_at ? new Date(room.last_message_at).toLocaleDateString() : ""}
                                        </span>
                                    </div>
                                    <div className={styles.listingTitle}>{room.listing?.title || "Unknown Listing"}</div>
                                    <div className={styles.lastMessage}>{room.last_message || "No messages yet"}</div>
                                </div>
                                {room.listing?.images?.[0] && (
                                    <img src={room.listing.images[0]} alt="Listing" className={styles.listingThumbnail} />
                                )}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
