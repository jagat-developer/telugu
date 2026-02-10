"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import styles from "./Dashboard.module.css";
import Link from "next/link";

type TabType = "my-ads" | "messages" | "favourites" | "orders" | "profile";

function DashboardContent() {
    const { user, listings, favorites, conversations, messages, orders, deleteListing, showAlert, showConfirm } = useAppContext();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState<TabType>("my-ads");
    const [messageFilter, setMessageFilter] = useState<'inbound' | 'outbound'>('inbound');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        try {
            // Upload to storage
            const { uploadAvatar, updateProfile } = await import("@/lib/db/profile");
            const avatarUrl = await uploadAvatar(file, user.id);

            // Update profile
            await updateProfile(user.id, { avatar_url: avatarUrl });

            showAlert("Success", "Profile photo updated successfully!");

            // Reload page to reflect changes (simplest way to update user metadata in context)
            window.location.reload();
        } catch (error: any) {
            console.error("Error uploading photo:", error);
            showAlert("Error", `Failed to upload photo: ${error.message || "Unknown error"}`);
        }
    };

    useEffect(() => {
        if (!user) {
            router.push("/login");
        }
        const tab = searchParams.get("tab") as TabType;
        if (tab) setActiveTab(tab);
    }, [user, router, searchParams]);

    if (!user) return null;

    const myListings = listings.filter(l => l.seller?.id === user.id || l.user_id === user.id);
    const favoriteListings = listings.filter(l => favorites.includes(l.id));

    const filteredConversations = conversations.filter(room => {
        if (messageFilter === 'inbound') {
            return room.seller_id === user.id;
        } else {
            return room.buyer_id === user.id;
        }
    });

    const handleDeleteListing = async (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        showConfirm(
            "Delete Listing",
            "Are you sure you want to delete this listing? This action cannot be undone.",
            async () => {
                try {
                    await deleteListing(id);
                } catch (err) {
                    showAlert("Error", "Failed to delete listing. Please try again.");
                }
            }
        );
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case "my-ads":
                return (
                    <div className={styles.tabPane}>
                        <div className={styles.paneHeader}>
                            <h2>My Ads</h2>
                            <Link href="/post-ad" className={styles.postBtn}>+ Post New Ad</Link>
                        </div>
                        {myListings.length > 0 ? (
                            <div className={styles.listingGrid}>
                                {myListings.map(listing => (
                                    <div key={listing.id} className={styles.cardWrapper}>
                                        <ListingCard {...listing} />
                                        <div className={styles.cardActions}>
                                            <Link href={`/post-ad?id=${listing.id}`} className={styles.editBtn}>Edit</Link>
                                            <button className={styles.deleteBtn} onClick={(e) => handleDeleteListing(e, listing.id)}>Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>📦</div>
                                <h3>No active ads yet</h3>
                                <p>You haven't posted any listings yet. Get started and reach local buyers.</p>
                                <Link href="/post-ad" className={styles.primaryBtn}>Post Your First Ad</Link>
                            </div>
                        )}
                    </div>
                );
            case "messages":
                return (
                    <div className={styles.tabPane}>
                        <div className={styles.paneHeader}>
                            <h2>My Messages</h2>
                        </div>

                        <div className={styles.subTabs}>
                            <button
                                className={messageFilter === 'inbound' ? styles.activeSubTab : styles.subTab}
                                onClick={() => setMessageFilter('inbound')}
                            >
                                My Listings
                            </button>
                            <button
                                className={messageFilter === 'outbound' ? styles.activeSubTab : styles.subTab}
                                onClick={() => setMessageFilter('outbound')}
                            >
                                My Enquiries
                            </button>
                        </div>
                        {filteredConversations.length > 0 ? (
                            <div className={styles.messageList}>
                                {filteredConversations.map(room => (
                                    <Link
                                        key={room.id}
                                        href={`/chat?id=${room.listing_id}&room=${room.id}`}
                                        className={styles.messageItem}
                                        style={{ textDecoration: 'none', color: 'inherit' }}
                                    >
                                        <div className={styles.messageAvatar}>
                                            {room.other_party?.full_name?.[0]?.toUpperCase() || "U"}
                                        </div>
                                        <div className={styles.messageInfo}>
                                            <div className={styles.messageTop}>
                                                <span className={styles.senderName}>{room.other_party?.full_name || "User"}</span>
                                                <span className={styles.messageTime}>
                                                    {room.last_message_at ? new Date(room.last_message_at).toLocaleDateString() : ""}
                                                </span>
                                            </div>
                                            <div className={styles.messageTop}>
                                                <p className={styles.messagePreview}>{room.last_message || "No messages yet"}</p>
                                                {room.listing && (
                                                    <span style={{ fontSize: '0.75rem', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                                                        {room.listing.title.substring(0, 20)}{room.listing.title.length > 20 ? '...' : ''}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <h3>No {messageFilter === 'inbound' ? 'messages on your ads' : 'enquiries sent'} yet.</h3>
                            </div>
                        )}
                    </div>
                );
            case "favourites":
                return (
                    <div className={styles.tabPane}>
                        <div className={styles.paneHeader}>
                            <h2>My Favourites</h2>
                        </div>
                        {favoriteListings.length > 0 ? (
                            <div className={styles.listingGrid}>
                                {favoriteListings.map(listing => (
                                    <ListingCard key={listing.id} {...listing} />
                                ))}
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>❤️</div>
                                <h3>Your wishlist is empty</h3>
                                <p>Save listings to keep track of items you're interested in.</p>
                            </div>
                        )}
                    </div>
                );
            case "orders":
                return (
                    <div className={styles.tabPane}>
                        <div className={styles.paneHeader}>
                            <h2>My Orders</h2>
                        </div>
                        {orders.length > 0 ? (
                            <div className={styles.ordersList}>
                                {orders.map(order => (
                                    <div key={order.id} className={styles.orderItem}>
                                        <img src={order.image} alt={order.item} className={styles.orderImage} />
                                        <div className={styles.orderInfo}>
                                            <div className={styles.orderItemName}>{order.item}</div>
                                            <div className={styles.orderMeta}>
                                                <span>Order ID: {order.id}</span>
                                                <span>Date: {order.date}</span>
                                            </div>
                                            <div style={{ marginTop: '8px' }}>
                                                <span className={`${styles.statusPill} ${order.status === 'Delivered' ? styles.statusDelivered : order.status === 'Shipped' ? styles.statusShipped : styles.statusPending}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className={styles.orderPrice}>{order.price}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>🛍️</div>
                                <h3>No orders found</h3>
                                <p>Once you purchase items with secure payment, they'll appear here.</p>
                            </div>
                        )}
                    </div>
                );
            case "profile":
                return (
                    <div className={styles.tabPane}>
                        <div className={styles.paneHeader}>
                            <h2>My Profile</h2>
                        </div>
                        <div className={styles.profileContent}>
                            <div className={styles.profileSide}>
                                <div className={styles.avatarXLarge}>{(user.user_metadata?.full_name || user.email || user.phone || "U")[0].toUpperCase()}</div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                    onChange={handlePhotoUpload}
                                />
                                <button
                                    className={styles.uploadBtn}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    Upload profile photo
                                </button>
                            </div>
                            <div className={styles.profileMain}>
                                <div className={styles.profileField}>
                                    <label>Display Name</label>
                                    <div className={styles.fieldValue}>
                                        <span>{user.user_metadata?.full_name || user.email || user.phone || "User"}</span>
                                        <Link href="/profile" className={styles.textBtn}>Edit</Link>
                                    </div>
                                </div>
                                <div className={styles.profileField}>
                                    <label>Email Address</label>
                                    <div className={styles.fieldValue}>
                                        <span>{user.email || "Not set"}</span>
                                        {user.email && (
                                            <span className={user.email_confirmed_at ? styles.verifiedTag : styles.unverifiedTag}>
                                                {user.email_confirmed_at ? "Verified" : "Unverified"}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className={styles.profileField}>
                                    <label>Phone Number</label>
                                    <div className={styles.fieldValue}>
                                        <span>{user.phone || "Not set"}</span>
                                        {user.phone && (
                                            <span className={user.phone_confirmed_at ? styles.verifiedTag : styles.unverifiedTag}>
                                                {user.phone_confirmed_at ? "Verified" : "Unverified"}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className={styles.profileField}>
                                    <label>Member Since</label>
                                    <span>January 2026</span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className={styles.pageWrapper}>
            <div className={styles.dashboardHeader}>
                <div className={styles.headerContainer}>
                    <div className={styles.tabList}>
                        <button
                            className={`${styles.tabBtn} ${activeTab === "my-ads" ? styles.active : ""}`}
                            onClick={() => setActiveTab("my-ads")}
                        >
                            My Ads
                        </button>
                        <button
                            className={`${styles.tabBtn} ${activeTab === "messages" ? styles.active : ""}`}
                            onClick={() => setActiveTab("messages")}
                        >
                            My Messages
                        </button>
                        <button
                            className={`${styles.tabBtn} ${activeTab === "favourites" ? styles.active : ""}`}
                            onClick={() => setActiveTab("favourites")}
                        >
                            My Favourites
                        </button>
                        <button
                            className={`${styles.tabBtn} ${activeTab === "orders" ? styles.active : ""}`}
                            onClick={() => setActiveTab("orders")}
                        >
                            My Orders
                        </button>
                        <button
                            className={`${styles.tabBtn} ${activeTab === "profile" ? styles.active : ""}`}
                            onClick={() => setActiveTab("profile")}
                        >
                            My Profile
                        </button>
                    </div>
                    <Link href="/settings" className={styles.settingsLink}>
                        Account Settings
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                    </Link>
                </div>
            </div>

            <main className={styles.mainContent}>
                <div className={styles.contentContainer}>
                    {renderTabContent()}
                </div>
            </main>
        </div>
    );
}

export default function DashboardPage() {
    return (
        <div className={styles.pageWrapper}>
            <Navbar />
            <Suspense fallback={
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <div className="loader">Loading dashboard...</div>
                </div>
            }>
                <DashboardContent />
            </Suspense>
            <Footer />
        </div>
    );
}

