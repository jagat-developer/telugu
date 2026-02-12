"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import styles from "./Chat.module.css";
import { useAppContext } from "@/context/AppContext";
import { supabase } from "@/lib/supabase";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

function ChatContent() {
    const { listings, sendMessage, user } = useAppContext();
    const searchParams = useSearchParams();
    const router = useRouter();
    const listingId = searchParams.get("id");
    const roomIdParam = searchParams.get("room");
    const initialMessageParam = searchParams.get("initialMessage");

    const [room, setRoom] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const product = listings.find(l => l.id === listingId);

    // Initial Load: Room and Messages
    useEffect(() => {
        if (initialMessageParam && !inputValue) {
            setInputValue(initialMessageParam);
        }
        if (!user || (!listingId && !roomIdParam)) {
            setLoading(false);
            return;
        }

        const setupChat = async () => {
            const { getOrCreateChatRoom, getChatMessages } = await import("@/lib/db/chat");
            try {
                let activeRoom = null;
                if (roomIdParam) {
                    // Fetch existing room details
                    const { data, error } = await supabase
                        .from('chat_rooms')
                        .select(`
                            *,
                            listing:listings (title, images, price, price_type),
                            buyer:profiles!chat_rooms_buyer_id_fkey (full_name, avatar_url),
                            seller:profiles!chat_rooms_seller_id_fkey (full_name, avatar_url)
                        `)
                        .eq('id', roomIdParam)
                        .single();

                    if (error) throw error;
                    const isBuyer = data.buyer_id === user.id;
                    activeRoom = {
                        ...data,
                        other_party: isBuyer ? data.seller : data.buyer
                    };
                } else if (listingId && product?.user_id) {
                    // Create or get room based on listing
                    const result = await getOrCreateChatRoom(listingId, user.id, product.user_id);
                    // Track chat engagement
                    const { trackChat } = useAppContext();
                    trackChat(listingId);

                    // Redirect to include room ID in URL for better stability
                    router.replace(`/chat?id=${listingId}&room=${result.id}`);
                    return;
                }

                if (activeRoom) {
                    setRoom(activeRoom);
                    const msgs = await getChatMessages(activeRoom.id);
                    setMessages(msgs);
                }
            } catch (err) {
                console.error("Chat setup error:", JSON.stringify(err, null, 2));
            } finally {
                setLoading(false);
            }
        };

        setupChat();
    }, [user, listingId, roomIdParam, product]);

    // Real-time subscription
    useEffect(() => {
        if (!room?.id) return;

        const channel = supabase
            .channel(`room:${room.id}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'chat_messages',
                filter: `room_id=eq.${room.id}`
            }, (payload: any) => {
                setMessages(prev => [...prev, payload.new]);
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [room?.id]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim() && room?.id) {
            const content = inputValue.trim();
            setInputValue("");
            await sendMessage(room.id, content);
        }
    };

    if (!user) {
        return (
            <div className={styles.page}>
                <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <div style={{ textAlign: 'center' }}>
                        <h2>Please login to chat with the owner</h2>
                        <Link href="/login" className="btn-primary" style={{ marginTop: '20px', display: 'inline-block' }}>Login Now</Link>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className={styles.page}>
                <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <div className="loader">Initializing chat...</div>
                </div>
            </div>
        );
    }

    if (!room) {
        return (
            <div className={styles.page}>
                <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <div style={{ textAlign: 'center' }}>
                        <h2>Conversation not found</h2>
                        <Link href="/messages" className="text-link">Back to messages</Link>
                    </div>
                </div>
            </div>
        );
    }

    const otherPartyName = room.other_party?.full_name || "User";
    const listingInfo = room.listing || product;

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                {/* Left: Product Sidebar */}
                <aside className={styles.productSidebar}>
                    <div className={styles.productCard}>
                        <img
                            src={listingInfo?.images?.[0] || listingInfo?.image || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800"}
                            alt={listingInfo?.title}
                            className={styles.productImage}
                        />
                        <div className={styles.productInfo}>
                            <div className={styles.productPrice}>
                                {typeof listingInfo?.price === 'number' ? `$${listingInfo.price}` : listingInfo?.price}
                            </div>
                            <h3 className={styles.productTitle}>{listingInfo?.title}</h3>
                            <Link href={`/product/${listingInfo?.id}`} className="text-link">View original ad</Link>
                        </div>
                    </div>

                    <div className={styles.sellerCard}>
                        <div className={styles.avatar}>
                            {room.other_party?.avatar_url ? (
                                <img src={room.other_party.avatar_url} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
                            ) : (
                                room.other_party?.full_name?.[0]?.toUpperCase() || "U"
                            )}
                        </div>
                        <div>
                            <div className={styles.sellerName}>{otherPartyName}</div>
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
                            Chat with {otherPartyName}
                        </div>
                        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            Typically responds within 1 hour
                        </div>
                    </header>

                    <div className={styles.chatMessages}>
                        {messages.length === 0 && (
                            <div className={`${styles.messageBubble} ${styles.messageLeft}`}>
                                <span>Hello! I am interested in "{listingInfo?.title}". Is it still available?</span>
                                <span className={styles.messageTime}>Automated</span>
                            </div>
                        )}

                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`${styles.messageBubble} ${msg.sender_id === user.id ? styles.messageRight : styles.messageLeft}`}
                            >
                                <span>{msg.content}</span>
                                <span className={styles.messageTime}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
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
                        <button type="submit" className={styles.sendBtn} disabled={!inputValue.trim()}>
                            <svg viewBox="0 0 24 24" className={styles.sendIcon} fill="currentColor">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                            </svg>
                        </button>
                    </form>
                </main>
            </div>
        </div>
    );
}

export default function ChatPage() {
    return (
        <Suspense fallback={
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="loader">Loading chat...</div>
            </div>
        }>
            <ChatContent />
        </Suspense>
    );
}
