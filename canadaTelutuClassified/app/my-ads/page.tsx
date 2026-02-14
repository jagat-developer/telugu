"use client";

import { useAppContext } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import styles from "./MyAds.module.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";

import { useState } from "react";
import { FaArrowTrendUp } from "react-icons/fa6";

export default function MyAdsPage() {
    return (
        <Suspense fallback={<div>Loading dashboard...</div>}>
            <MyAdsContent />
        </Suspense>
    );
}

function MyAdsContent() {
    const { user, listings, isLoadingUser, showAlert, showConfirm, refreshListings, toggleListingStatus, deleteListing, premiumPlans } = useAppContext();
    const router = useRouter();
    const searchParams = useSearchParams();
    const paymentStatus = searchParams.get("payment");
    const [selectedListing, setSelectedListing] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<string>('');

    useEffect(() => {
        if (premiumPlans.length > 0 && !selectedPlan) {
            setSelectedPlan(premiumPlans[0].id);
        }
    }, [premiumPlans, selectedPlan]);

    useEffect(() => {
        if (!isLoadingUser && !user) {
            router.push("/login");
        }
    }, [user, isLoadingUser, router]);

    // Handle payment return
    useEffect(() => {
        if (paymentStatus === "success") {
            showAlert("Payment Successful!", "Your ad boost has been activated. It may take a few moments to appear in search results.");
            refreshListings();
            // Clear the param
            router.replace("/my-ads");
        } else if (paymentStatus === "cancelled") {
            showAlert("Notice", "Payment was cancelled. Your ad is still active but was not boosted.");
            router.replace("/my-ads");
        }
    }, [paymentStatus, showAlert, refreshListings, router]);

    const handleBoost = async () => {
        if (!selectedListing) return;
        setLoading(true);
        try {
            const res = await fetch('/api/stripe/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    listingId: selectedListing.id,
                    planType: selectedPlan
                })
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert('Error creating checkout session: ' + data.error);
            }
        } catch (err) {
            console.error(err);
            alert('Failed to initiate payment');
        } finally {
            setLoading(false);
        }
    };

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

    if (!user) return null;

    // Filter listings belonging to the current user
    const myListings = listings.filter(l => l.seller?.id === user.id || l.user_id === user.id);

    return (
        <main className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1>My Ads</h1>
                    <p>Manage and track your active listings</p>
                </div>
                <Link href="/post-ad" className={styles.postBtn}>+ Post New Ad</Link>
            </div>

            {myListings.length > 0 ? (
                <div className={styles.grid}>
                    {myListings.map(listing => (
                        <div key={listing.id} className={styles.cardWrapper}>
                            <div className={styles.imageContainer}>
                                <ListingCard {...listing} href={`/my-ads/${listing.id}`} />
                                {listing.boost_expires_at && new Date(listing.boost_expires_at) > new Date() && (
                                    <div className={styles.boostBadge}>
                                        <FaArrowTrendUp /> Boost Active
                                    </div>
                                )}
                            </div>
                            <div className={styles.statsRow}>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Views</span>
                                    <span className={styles.statValue}>{listing.views_count || 0}</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Impr.</span>
                                    <span className={styles.statValue}>{listing.impressions_count || 0}</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Messages</span>
                                    <span className={styles.statValue}>{listing.chats_count || 0}</span>
                                </div>
                            </div>
                            <div className={styles.actions}>
                                <div className={styles.statusToggle}>
                                    <span className={styles.toggleLabel}>{listing.status === 'active' ? 'Active' : 'Inactive'}</span>
                                    <button
                                        className={listing.status === 'active' ? styles.toggleOn : styles.toggleOff}
                                        onClick={() => toggleListingStatus(listing.id, listing.status || 'active')}
                                        style={{
                                            width: '40px',
                                            height: '20px',
                                            borderRadius: '10px',
                                            background: listing.status === 'active' ? '#10b981' : '#cbd5e1',
                                            border: 'none',
                                            cursor: 'pointer',
                                            position: 'relative',
                                            padding: '2px',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}
                                    >
                                        <div style={{
                                            width: '16px',
                                            height: '16px',
                                            borderRadius: '50%',
                                            background: 'white',
                                            marginLeft: listing.status === 'active' ? '20px' : '0',
                                            transition: 'margin 0.2s'
                                        }} />
                                    </button>
                                </div>
                                <Link href={`/post-ad?id=${listing.id}`} className={styles.editBtn}>Edit</Link>
                                {!(listing.boost_expires_at && new Date(listing.boost_expires_at) > new Date()) && (
                                    <button
                                        className={styles.boostBtn}
                                        onClick={() => setSelectedListing(listing)}
                                    >
                                        <FaArrowTrendUp /> Boost
                                    </button>
                                )}
                                <button className={styles.deleteBtn} onClick={(e) => handleDeleteListing(e, listing.id)}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className={styles.empty}>
                    <div className={styles.emptyIcon}>📦</div>
                    <h2>No active ads yet</h2>
                    <p>You haven't posted any listings yet. Click the button below to get started.</p>
                    <Link href="/post-ad" className={styles.emptyBtn}>Post Your First Ad</Link>
                </div>
            )}

            {selectedListing && (
                <div className={styles.modalOverlay} onClick={() => setSelectedListing(null)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <h2>Boost Your Ad</h2>
                        <p>Boost your visibility and reach more people in Canada.</p>

                        <div className={styles.planList}>
                            {premiumPlans.length > 0 ? (
                                premiumPlans.map((plan) => (
                                    <div
                                        key={plan.id}
                                        className={`${styles.planCard} ${selectedPlan === plan.id ? styles.selected : ''}`}
                                        onClick={() => setSelectedPlan(plan.id)}
                                    >
                                        <div className={styles.planInfo}>
                                            <h3 className={styles.planName}>{plan.label}</h3>
                                            <p className={styles.planDesc}>{plan.description || "Boost your ad visibility"}</p>
                                            <span className={styles.planDuration}>{plan.duration_days} Days Active</span>
                                        </div>
                                        <div className={styles.planPriceWrapper}>
                                            <div className={styles.planPrice}>
                                                <span className={styles.planCurrency}>$</span>
                                                {plan.price}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p>Loading premium plans...</p>
                            )}
                        </div>

                        <div className={styles.modalActions}>
                            <button className={styles.cancelBtn} onClick={() => setSelectedListing(null)}>Cancel</button>
                            <button
                                className={styles.checkoutBtn}
                                onClick={handleBoost}
                                disabled={loading}
                            >
                                {loading ? 'Redirecting...' : 'Continue to Payment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
