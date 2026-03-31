"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import styles from "./Chat.module.css";
import { useAppContext } from "@/context/AppContext";
import { createClient } from "@/lib/supabase/client";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import VerificationBadge from "@/components/VerificationBadge";

function ChatContent() {
    const supabase = createClient();
    const { listings, sendMessage, user, blockFeatures, showToast } = useAppContext();
    const searchParams = useSearchParams();
    const router = useRouter();
    const listingId = searchParams.get("id");
    const roomIdParam = searchParams.get("room");
    const initialMessageParam = searchParams.get("initialMessage");

    const [room, setRoom] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [inputValue, setInputValue] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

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
                            buyer:profiles!chat_rooms_buyer_id_fkey (full_name, avatar_url, is_verified),
                            seller:profiles!chat_rooms_seller_id_fkey (full_name, avatar_url, is_verified)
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
                    // Track engagement
                    const { trackChat } = useAppContext();
                    trackChat(listingId);

                    // Redirect to include room ID in URL for better stability
                    router.replace(`/chat?id=${listingId}&room=${result.id}`);
                    return;
                }

                if (activeRoom) {
                    setRoom(activeRoom);
                    const msgs = await getChatMessages(activeRoom.id, 50);
                    setMessages(msgs);
                    setHasMore(msgs.length === 50);
                    // Scroll to bottom on initial load
                    setTimeout(scrollToBottom, 100);
                }
            } catch (err: any) {
                console.error("Chat setup error:", JSON.stringify(err, null, 2));
                showToast("Failed to load chat. Please try again.", "error");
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
                setMessages(prev => {
                    // Only add if not already present (deduping)
                    if (prev.some(m => m.id === payload.new.id)) return prev;
                    setTimeout(scrollToBottom, 50);
                    return [...prev, payload.new];
                });
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [room?.id]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const loadMoreMessages = async () => {
        if (loadingMore || !hasMore || messages.length === 0) return;

        setLoadingMore(true);
        // Save current scroll height to maintain position
        const container = chatContainerRef.current;
        const previousHeight = container?.scrollHeight || 0;
        const previousTop = container?.scrollTop || 0;

        try {
            const { getChatMessages } = await import("@/lib/db/chat");
            const oldestMsg = messages[0];
            const olderMsgs = await getChatMessages(room.id, 50, oldestMsg.created_at);

            if (olderMsgs.length < 50) {
                setHasMore(false);
            }

            setMessages(prev => [...olderMsgs, ...prev]);

            // Restore scroll position
            requestAnimationFrame(() => {
                if (container) {
                    const newHeight = container.scrollHeight;
                    container.scrollTop = newHeight - previousHeight + previousTop;
                }
            });

        } catch (error) {
            console.error("Failed to load more messages", error);
        } finally {
            setLoadingMore(false);
        }
    };

    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (blockFeatures?.chat) {
            alert("Account Restricted: You are blocked from sending messages.");
            return;
        }
        const file = e.target.files?.[0];
        if (!file || !room?.id || !user) return;

        // Reset input
        e.target.value = '';

        try {
            setUploading(true);

            let fileToUpload = file;
            const isImage = file.type.startsWith('image/');

            if (isImage) {
                // Dynamic import to avoid SSR issues
                const imageCompression = (await import('browser-image-compression')).default;

                const options = {
                    maxSizeMB: 1,
                    maxWidthOrHeight: 1920,
                    useWebWorker: true
                };

                try {
                    fileToUpload = await imageCompression(file, options);
                } catch (error) {
                    console.error("Compression failed, uploading original file:", error);
                }
            } else {
                // Validate size for non-images (2MB)
                if (file.size > 2 * 1024 * 1024) {
                    alert("File size must be less than 2MB");
                    setUploading(false);
                    return;
                }
            }

            const fileExt = fileToUpload.name.split('.').pop() || 'jpg';
            const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
            const filePath = `${room.id}/${fileName}`;

            // Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('chat-attachments')
                .upload(filePath, fileToUpload);

            if (uploadError) throw uploadError;

            // Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('chat-attachments')
                .getPublicUrl(filePath);

            const type = isImage ? 'image' : 'file';

            // Send message with attachment
            const { sendChatMessage } = await import("@/lib/db/chat");
            await sendChatMessage(room.id, user.id, "", {
                type,
                url: publicUrl,
                name: file.name, // Use original name for display
                size: fileToUpload.size
            });

            setTimeout(scrollToBottom, 100);

        } catch (error) {
            console.error("Error uploading file:", error);
            alert("Failed to upload file");
        } finally {
            setUploading(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (blockFeatures?.chat) {
            showToast("Account Restricted: You are blocked from sending messages.", "error");
            return;
        }
        if (isSending) return;

        if (inputValue.trim() && room?.id && user) {
            const content = inputValue.trim();
            setIsSending(true);
            const prevValue = inputValue;
            setInputValue("");
            
            try {
                const { sendChatMessage } = await import("@/lib/db/chat");
                await sendChatMessage(room.id, user.id, content);
                setTimeout(scrollToBottom, 100);
            } catch (err: any) {
                console.error("Failed to send message:", err);
                setInputValue(prevValue); // Restore value
                showToast("Failed to send message. Please try again. " + (err.message || ""), "error");
            } finally {
                setIsSending(false);
            }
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
                            <div className={styles.sellerName}>
                                {otherPartyName}
                                {room.other_party?.is_verified && <VerificationBadge />}
                            </div>
                            <div className={styles.sellerStatus}>
                                <span style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%' }}></span>
                                Online
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Mobile Compact Listing Header */}
                <div className={styles.mobileListingHeader}>
                    <img
                        src={listingInfo?.images?.[0] || listingInfo?.image || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800"}
                        alt={listingInfo?.title}
                        className={styles.mobileListingImage}
                    />
                    <div className={styles.mobileListingInfo}>
                        <div className={styles.mobileListingTitle}>{listingInfo?.title}</div>
                        <div className={styles.mobileListingPrice}>
                            {typeof listingInfo?.price === 'number' ? `$${listingInfo.price}` : listingInfo?.price}
                        </div>
                    </div>
                    <Link href={`/product/${listingInfo?.id}`} className="btn-ghost" style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                        View
                    </Link>
                </div>

                {/* Right: Chat Window */}
                <main className={styles.chatWindow}>
                    <header className={styles.chatHeader}>
                        <div className={styles.headerInfo}>
                            <div className={styles.chatHeaderTitle}>
                                {otherPartyName}
                                {room.other_party?.is_verified && <VerificationBadge />}
                            </div>
                            <div className={styles.responseTime}>
                                Typically responds within 1 hour
                            </div>
                        </div>
                    </header>

                    <div className={styles.chatMessages} ref={chatContainerRef}>
                        {hasMore && (
                            <div style={{ textAlign: 'center', padding: '10px' }}>
                                <button
                                    onClick={loadMoreMessages}
                                    className="btn-ghost"
                                    disabled={loadingMore}
                                    style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                                >
                                    {loadingMore ? 'Loading...' : 'Load Previous Messages'}
                                </button>
                            </div>
                        )}

                        {messages.length === 0 && (
                            <div className={`${styles.messageBubble} ${styles.messageLeft}`}>
                                <span>Hello! I am interested in "{listingInfo?.title}". Is it still available?</span>
                                <span className={styles.messageTime}>Automated</span>
                            </div>
                        )}

                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`${styles.messageBubble} ${msg.sender_id === user?.id ? styles.messageRight : styles.messageLeft}`}
                            >
                                {msg.message_type === 'image' ? (
                                    <div className={styles.messageImageWrapper}>
                                        <img
                                            src={msg.file_url}
                                            alt="Attachment"
                                            className={styles.messageImage}
                                            onClick={() => window.open(msg.file_url, '_blank')}
                                        />
                                    </div>
                                ) : msg.message_type === 'file' ? (
                                    <a href={msg.file_url} target="_blank" rel="noopener noreferrer" className={styles.messageFile}>
                                        <div className={styles.fileIcon}>📄</div>
                                        <div className={styles.fileInfo}>
                                            <span className={styles.fileName}>{msg.file_name}</span>
                                            <span className={styles.fileSize}>
                                                {msg.file_size ? (msg.file_size / 1024).toFixed(1) + ' KB' : ''}
                                            </span>
                                        </div>
                                    </a>
                                ) : (
                                    <span>{msg.content}</span>
                                )}
                                <span className={styles.messageTime}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className={styles.chatInputArea} onSubmit={handleSend}>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            style={{ display: 'none' }}
                            accept="image/*,.pdf,.doc,.docx,.txt"
                        />
                        {/* Attachment button hidden as per request */}
                        {/* <button
                            type="button"
                            className={styles.attachBtn}
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            title="Attach file (max 2MB)"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={styles.attachIcon}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                        </button> */}
                        <div className={styles.inputWrapper}>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder={blockFeatures?.chat ? "You are blocked from sending messages" : "Type your message here..."}
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                disabled={blockFeatures?.chat}
                                autoFocus
                            />
                        </div>
                        <button 
                            type="submit" 
                            className={styles.sendBtn} 
                            disabled={(!inputValue.trim() && !uploading && !isSending) || blockFeatures?.chat || isSending}
                        >
                            {uploading || isSending ? (
                                <div className="spinner-small"></div>
                            ) : (
                                <svg viewBox="0 0 24 24" className={styles.sendIcon} fill="currentColor">
                                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                </svg>
                            )}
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
