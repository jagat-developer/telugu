"use client";

import ListingCardV2 from "@/components/ListingCardV2";
import styles from "./ProductDetail.module.css";
import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";

export default function ProductDetail() {
    const params = useParams();
    const router = useRouter();
    const { listings, user, trackView } = useAppContext();
    const [showPhone, setShowPhone] = useState(false);
    const viewTrackedRef = useRef(false);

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
                            <div className={styles.sellerProfile}>
                                <div className={styles.avatar}>{product.seller?.initials || "U"}</div>
                                <div className={styles.sellerInfo}>
                                    <h3>{product.seller?.name || "Verified User"}</h3>
                                    <p className={styles.sellerMeta}>Member since {product.seller?.memberSince || "Jan 2024"}</p>
                                </div>
                            </div>
                            {user?.id !== product.user_id && (
                                <>
                                    <Link
                                        href={`/chat?id=${product.id}`}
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
                            {user?.id === product.user_id && (
                                <Link href={`/post-ad?id=${product.id}`} className={styles.btnPrimary} style={{ textAlign: 'center', display: 'block' }}>
                                    ✏️ Edit Ad
                                </Link>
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
        </div>
    );
}
