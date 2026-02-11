"use client";

import ListingCardV2 from "@/components/ListingCardV2";
import styles from "./ProductDetail.module.css";
import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { FaArrowTrendUp, FaEye, FaBullhorn, FaMessage } from "react-icons/fa6";

export default function ProductDetail() {
    const params = useParams();
    const router = useRouter();
    const { listings, user, trackView, premiumPlans, refreshListings } = useAppContext();
    const [showPhone, setShowPhone] = useState(false);
    const viewTrackedRef = useRef(false);
    const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<string>('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (premiumPlans.length > 0 && !selectedPlan) {
            setSelectedPlan(premiumPlans[0].id);
        }
    }, [premiumPlans, selectedPlan]);

    // Find product from global state
    const product = listings.find(l => l.id === params.id) || listings[0];

    useEffect(() => {
        if (product && product.id && !viewTrackedRef.current) {
            trackView(product.id);
            viewTrackedRef.current = true;
        }
    }, [product?.id, trackView]);

    const handleShowPhone = () => {
        if (!user) {
            router.push(`/login?returnTo=/product/${product.id}`);
            return;
        }
        setShowPhone(true);
    };

    const handleSendMessage = (e: React.MouseEvent) => {
        if (!user) {
            e.preventDefault();
            router.push(`/login?returnTo=/product/${product.id}`);
        }
    };

    const handleBoost = async () => {
        if (!product) return;
        setLoading(true);
        try {
            const res = await fetch('/api/stripe/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    listingId: product.id,
                    planType: selectedPlan
                })
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert('Error: ' + data.error);
            }
        } catch (err) {
            console.error(err);
            alert('Failed to initiate payment');
        } finally {
            setLoading(false);
        }
    };

    const isOwner = user?.id === product?.user_id;
    const isBoosted = product?.boost_expires_at && new Date(product.boost_expires_at) > new Date();

    const similarListings = listings.filter(l => l.id !== product.id).slice(0, 4);

    const mockDetails = [
        { label: "Condition", value: "Used - Good" },
        { label: "Negotiable", value: "Yes" },
        { label: "Category", value: product.category },
    ];

    return (
        <div className={styles.page}>
            <div className="container">
                {/* Breadcrumbs */}
                <div className={styles.breadcrumbs}>
                    <Link href="/">Home</Link>
                    <span>›</span>
                    <Link href="/real-estate">{product.category}</Link>
                    <span>›</span>
                    <span>{product.title}</span>
                </div>

                <div className={styles.layout}>
                    {/* Main Content */}
                    <div className={styles.mainContent}>
                        {/* Gallery */}
                        <div className={styles.gallery}>
                            <img src={product.image} alt={product.title} className={styles.mainImage} />
                        </div>

                        {/* Product Info */}
                        <div className={styles.infoSection}>
                            <div className={styles.infoHeader}>
                                <div>
                                    <h1 className={styles.title}>{product.title}</h1>
                                    <div className={styles.meta}>
                                        <span>📍 {product.location}</span>
                                        {product.address && <span>🏢 {product.address}</span>}
                                        <span>🕒 {product.time}</span>
                                    </div>
                                </div>
                                <div className={styles.price}>{product.price}</div>
                            </div>
                            <div className={styles.actions}>
                                <button className={styles.actionBtn}>🤍 Save</button>
                                <button className={styles.actionBtn}>🔗 Share</button>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className={styles.detailsCard}>
                            <h2 className={styles.sectionHeading}>Details</h2>
                            <div className={styles.detailsGrid}>
                                {mockDetails.map((detail, idx) => (
                                    <div key={idx} className={styles.detailItem}>
                                        <span className={styles.detailLabel}>{detail.label}</span>
                                        <span className={styles.detailValue}>{detail.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div className={styles.descriptionCard}>
                            <h2 className={styles.sectionHeading}>Description</h2>
                            <div className={styles.descriptionText}>
                                <p>{product.description}</p>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <aside className={styles.sidebar}>
                        {/* Seller Card */}
                        <div className={styles.card}>
                            {isOwner ? (
                                <div className={styles.performanceWrapper}>
                                    <div className={styles.sidebarHeader}>
                                        <h3>Ad Insights</h3>
                                        <button className={styles.refreshBtn} onClick={refreshListings}>Refresh</button>
                                    </div>

                                    <div className={styles.sidebarStats}>
                                        <div className={styles.sidebarStatItem}>
                                            <FaEye />
                                            <div className={styles.statContent}>
                                                <span className={styles.statValue}>{product.views_count || 0}</span>
                                                <span className={styles.statLabel}>Total Views</span>
                                            </div>
                                        </div>
                                        <div className={styles.sidebarStatItem}>
                                            <FaBullhorn />
                                            <div className={styles.statContent}>
                                                <span className={styles.statValue}>{product.impressions_count || 0}</span>
                                                <span className={styles.statLabel}>Impressions</span>
                                            </div>
                                        </div>
                                        <div className={styles.sidebarStatItem}>
                                            <FaMessage />
                                            <div className={styles.statContent}>
                                                <span className={styles.statValue}>{product.chats_count || 0}</span>
                                                <span className={styles.statLabel}>Active Chats</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className={styles.sidebarDivider} />

                                    <div className={styles.boostSection}>
                                        {isBoosted ? (
                                            <div className={styles.activeBoostBadgeSidebar}>
                                                <FaArrowTrendUp /> Boosted until {new Date(product.boost_expires_at!).toLocaleDateString()}
                                            </div>
                                        ) : (
                                            <button className={styles.sidebarBoostBtn} onClick={() => setIsBoostModalOpen(true)}>
                                                <FaArrowTrendUp /> Boost Visibility
                                            </button>
                                        )}
                                    </div>

                                    <div className={styles.sidebarDivider} />

                                    <Link href={`/post-ad?id=${product.id}`} className={styles.btnPrimary} style={{ textAlign: 'center', display: 'block' }}>
                                        ✏️ Edit Ad
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    <div className={styles.sellerProfile}>
                                        <div className={styles.avatar}>{product.seller?.name?.[0] || 'U'}</div>
                                        <div className={styles.sellerInfo}>
                                            <h3>{product.seller?.name || 'Anonymous User'}</h3>
                                            <p className={styles.sellerMeta}>Member since 2026</p>
                                        </div>
                                    </div>
                                    <Link
                                        href={`/messages?userId=${product.user_id}&adId=${product.id}`}
                                        className={styles.btnPrimary}
                                        style={{ textAlign: 'center', display: 'block' }}
                                        onClick={handleSendMessage}
                                    >
                                        📧 Send Message
                                    </Link>
                                    <button className={styles.btnSecondary} onClick={handleShowPhone}>
                                        {showPhone ? `📞 ${product.phone || "No phone provided"}` : "📞 Show Phone Number"}
                                    </button>
                                </>
                            )}
                        </div>
                    </aside>
                </div>

                {/* Similar Listings */}
                <div className={styles.similarSection}>
                    <div className="section-title">
                        <h2>Similar Listings</h2>
                    </div>
                    <div className={styles.similarGrid}>
                        {similarListings.map((listing) => (
                            <ListingCardV2 key={listing.id} {...listing} />
                        ))}
                    </div>
                </div>
            </div>

            {/* Boost Modal */}
            {isBoostModalOpen && (
                <div className={styles.modalOverlay} onClick={() => setIsBoostModalOpen(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <h2>Boost Your Ad</h2>
                        <p>Increase visibility and reach more buyers in Canada.</p>

                        <div className={styles.planList}>
                            {premiumPlans.map((plan) => (
                                <div
                                    key={plan.id}
                                    className={`${styles.planCard} ${selectedPlan === plan.id ? styles.selected : ''}`}
                                    onClick={() => setSelectedPlan(plan.id)}
                                >
                                    <div className={styles.planInfo}>
                                        <h3>{plan.label}</h3>
                                        <p>{plan.description || `Active for ${plan.duration_days} days`}</p>
                                    </div>
                                    <div className={styles.planPrice}>${plan.price}</div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.modalActions}>
                            <button className={styles.cancelBtn} onClick={() => setIsBoostModalOpen(false)}>Cancel</button>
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
        </div>
    );
}
