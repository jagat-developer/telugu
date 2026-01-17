"use client";

import React, { useState, useEffect, useRef } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./Chat.module.css";
import { useAppContext } from "@/context/AppContext";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function ChatPage() {
    const { listings, messages, sendMessage, user } = useAppContext();
    const searchParams = useSearchParams();
    const router = useRouter();
    const productId = searchParams.get("id");

    const product = listings.find(l => l.id === productId) || listings[0];
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim()) {
            sendMessage(inputValue);
            setInputValue("");
        }
    };

    if (!user?.isLoggedIn) {
        return (
            <>
                <Navbar />
                <div className={styles.page}>
                    <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                        <div style={{ textAlign: 'center' }}>
                            <h2>Please login to chat with the owner</h2>
                            <Link href="/login" className="btn-primary" style={{ marginTop: '20px', display: 'inline-block' }}>Login Now</Link>
                        </div>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className={styles.page}>
                <div className={styles.container}>
                    {/* Left: Product Sidebar */}
                    <aside className={styles.productSidebar}>
                        <div className={styles.productCard}>
                            <img src={product.image} alt={product.title} className={styles.productImage} />
                            <div className={styles.productInfo}>
                                <div className={styles.productPrice}>{product.price}</div>
                                <h3 className={styles.productTitle}>{product.title}</h3>
                                <Link href={`/product/${product.id}`} className="text-link">View original ad</Link>
                            </div>
                        </div>

                        <div className={styles.sellerCard}>
                            <div className={styles.avatar}>{product.seller?.initials || "U"}</div>
                            <div>
                                <div className={styles.sellerName}>{product.seller?.name || "Verified User"}</div>
                                <div className={styles.sellerStatus}>
                                    <span style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%' }}></span>
                                    Online
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Right: Chat Window */}
                    <main className={styles.chatWindow}>
                        <header className={styles.chatHeader}>
                            <div className={styles.chatHeaderTitle}>
                                Chat with {product.seller?.name || "Owner"}
                            </div>
                            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
                                Typically responds within 1 hour
                            </div>
                        </header>

                        <div className={styles.chatMessages}>
                            {/* Standard Welcome Message */}
                            <div className={`${styles.messageBubble} ${styles.messageLeft}`}>
                                <span>Hello! I am interested in "{product.title}". Is it still available?</span>
                                <span className={styles.messageTime}>Automated</span>
                            </div>

                            {/* Render actual messages from context (reversed to show newest at bottom) */}
                            {[...messages].reverse().map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`${styles.messageBubble} ${msg.sender === "Me" ? styles.messageRight : styles.messageLeft}`}
                                >
                                    <span>{msg.message}</span>
                                    <span className={styles.messageTime}>{msg.time}</span>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        <form className={styles.chatInputArea} onSubmit={handleSend}>
                            <div className={styles.inputWrapper}>
                                <input
                                    type="text"
                                    className={styles.input}
                                    placeholder="Type your message here..."
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <button type="submit" className={styles.sendBtn}>
                                <svg viewBox="0 0 24 24" className={styles.sendIcon} fill="currentColor">
                                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                </svg>
                            </button>
                        </form>
                    </main>
                </div>
            </div>
            <Footer />
        </>
    );
}
