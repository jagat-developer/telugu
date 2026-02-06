"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import styles from "./Dashboard.module.css";
import Link from "next/link";

type TabType = "my-ads" | "messages" | "favourites" | "orders" | "profile";

function DashboardContent() {
    const { user, listings, favorites, messages, orders, deleteListing } = useAppContext();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState<TabType>("my-ads");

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

    const handleDeleteListing = async (id: string) => {
        if (confirm("Are you sure you want to delete this listing? This action cannot be undone.")) {
            try {
                await deleteListing(id);
                // The context will refresh listings and update UI
            } catch (err) {
                alert("Failed to delete listing. Please try again.");
            }
        }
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
                                            <button className={styles.deleteBtn} onClick={() => handleDeleteListing(listing.id)}>Delete</button>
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
                        <div className={styles.promoBanner}>
                            <img src="/logo.png" alt="cTc Logo" className={styles.promoLogo} />
                            <div className={styles.promoText}>
                                <strong>Chat on the go</strong>
                                <span>Get new message alerts and chat in real time on the app</span>
                            </div>
                            <button className={styles.getAppBtn}>Get app</button>
                        </div>
                        <div className={styles.subTabs}>
                            <button className={styles.activeSubTab}>All Messages</button>
                            <button className={styles.subTab}>My Ads</button>
                            <button className={styles.subTab}>Replying To</button>
                        </div>
                        {messages.length > 0 ? (
                            <div className={styles.messageList}>
                                {messages.map(msg => (
                                    <div key={msg.id} className={styles.messageItem}>
                                        <div className={styles.messageAvatar}>{msg.sender[0]}</div>
                                        <div className={styles.messageInfo}>
                                            <div className={styles.messageTop}>
                                                <span className={styles.senderName}>{msg.sender}</span>
                                                <span className={styles.messageTime}>{msg.time}</span>
                                            </div>
                                            <div className={styles.messageTop}>
                                                <p className={styles.messagePreview}>{msg.message}</p>
                                                {msg.unreadCount && (
                                                    <span className={styles.unreadBadge}>{msg.unreadCount}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <h3>You don't have any messages yet!</h3>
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
                                <button className={styles.uploadBtn}>Upload profile photo</button>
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

