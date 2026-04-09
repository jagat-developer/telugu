"use client";

import { Listing } from "@/lib/MockData";
import ListingCardV2 from "@/components/ListingCardV2";
import styles from "./ProductDetail.module.css";
import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import Dialog from "@/components/Dialog";
import VerificationBadge from "@/components/VerificationBadge";
import PhotoLightbox from "@/components/PhotoLightbox";

export default function ProductDetail() {
    const params = useParams();
    const router = useRouter();
    const { listings, isLoadingListings, user, blockFeatures, trackView, refreshListings, favorites, toggleFavorite, isAdmin } = useAppContext();
    const [showPhone, setShowPhone] = useState(false);
    const viewTrackedRef = useRef(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);

    // Dialog State
    const [dialogState, setDialogState] = useState({
        isOpen: false,
        title: "",
        message: "",
        type: 'alert' as 'alert' | 'confirm',
        onConfirm: () => { },
    });

    // Find product from global state
    const product = listings.find(l => l.id === params.id);

    useEffect(() => {
        if (product && product.id && !viewTrackedRef.current) {
            trackView(product.id);
            viewTrackedRef.current = true;
            if (product.image) setSelectedImage(product.image);
        }
    }, [product?.id, trackView]);

    const handleShowPhone = () => {
        if (!product) return;
        if (!user) {
            setDialogState({
                isOpen: true,
                title: "Sign In Required",
                message: "Please sign in to view the seller's phone number.",
                type: 'confirm',
                onConfirm: () => {
                    setDialogState(prev => ({ ...prev, isOpen: false }));
                    router.push(`/login?returnTo=/product/${product.id}`);
                }
            });
            return;
        }
        setShowPhone(true);
    };

    const handleSendMessage = async (e: React.MouseEvent) => {
        e.preventDefault();

        if (!product) return;

        if (blockFeatures?.chat) {
            setDialogState({
                isOpen: true,
                title: "Account Restricted",
                message: "You are blocked from sending messages.",
                type: 'alert',
                onConfirm: () => setDialogState(prev => ({ ...prev, isOpen: false }))
            });
            return;
        }

        if (!user) {
            setDialogState({
                isOpen: true,
                title: "Sign In Required",
                message: "Please sign in to message the seller.",
                type: 'confirm',
                onConfirm: () => {
                    setDialogState(prev => ({ ...prev, isOpen: false }));
                    router.push(`/login?returnTo=/product/${product.id}`);
                }
            });
            return;
        }

        if (user.id === product.user_id) {
            setDialogState({
                isOpen: true,
                title: "Your Listing",
                message: "You cannot message yourself on your own listing.",
                type: 'alert',
                onConfirm: () => setDialogState(prev => ({ ...prev, isOpen: false }))
            });
            return;
        }

        if (!product.user_id) {
            setDialogState({
                isOpen: true,
                title: "Error",
                message: "Cannot message this seller.",
                type: 'alert',
                onConfirm: () => setDialogState(prev => ({ ...prev, isOpen: false }))
            });
            return;
        }

        try {
            // Dynamically import to avoid server-side issues if any
            const { getOrCreateChatRoom } = await import("@/lib/db/chat");
            const room = await getOrCreateChatRoom(product.id, user.id, product.user_id);
            router.push(`/chat?id=${product.id}&room=${room.id}&initialMessage=Hi, is this still available?`);
        } catch (error) {
            console.error("Error starting chat:", error);
            setDialogState({
                isOpen: true,
                title: "Error",
                message: `Failed to start conversation. ${error instanceof Error ? error.message : JSON.stringify(error)}`,
                type: 'alert',
                onConfirm: () => setDialogState(prev => ({ ...prev, isOpen: false }))
            });
        }
    };

    const handleShare = () => {
        if (!product) return;
        if (navigator.share) {
            navigator.share({
                title: product.title || "Check out this listing",
                text: product.description || "",
                url: window.location.href,
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(window.location.href);
            setDialogState({
                isOpen: true,
                title: "Link Copied",
                message: "Listing link has been copied to your clipboard.",
                type: 'alert',
                onConfirm: () => setDialogState(prev => ({ ...prev, isOpen: false }))
            });
        }
    };

    // Still fetching — show skeleton, not "not found"
    if (isLoadingListings) {
        return (
            <div className={styles.page}>
                <div className="container">
                    <div className={styles.loadingSkeleton}>
                        <div className={styles.skeletonProgressBar}>
                            <div className={styles.skeletonProgressFill} />
                        </div>
                        <div className={styles.skeletonLayout}>
                            <div className={styles.skeletonMain}>
                                <div className={styles.skeletonImageBlock} />
                                <div className={styles.skeletonInfoBlock}>
                                    <div className={styles.skeletonLine} style={{ width: '70%', height: '28px' }} />
                                    <div className={styles.skeletonLine} style={{ width: '40%' }} />
                                    <div className={styles.skeletonLine} style={{ width: '55%' }} />
                                    <div className={styles.skeletonLine} style={{ width: '30%', height: '24px', marginTop: '12px' }} />
                                </div>
            </div>
                            <div className={styles.skeletonSidebar}>
                                <div className={styles.skeletonLine} style={{ width: '100%', height: '180px', borderRadius: '12px' }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
                <h2 className="text-2xl font-bold text-slate-700">Listing Not Found</h2>
                <p className="text-slate-500">The listing you are looking for may have been removed or is unavailable.</p>
                <Link href="/listings" className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition">
                    Browse All Listings
                </Link>
            </div>
        );
    }

    const similarListings = listings.filter(l => l.id !== product.id).slice(0, 4);
    
    // Helper to format attribute keys (e.g., petFriendly -> Pet Friendly)
    const formatLabel = (key: string) => {
        const result = key
            .replace(/([A-Z])/g, " $1")
            .replace(/_/g, " ")
            .trim();
        return result.charAt(0).toUpperCase() + result.slice(1);
    };

    // Helper to format attribute values (handling arrays, booleans, strings)
    const formatValue = (value: any) => {
        if (Array.isArray(value)) return value.join(", ");
        if (typeof value === "boolean") return value ? "Yes" : "No";
        if (value === null || value === undefined) return "N/A";
        return String(value);
    };

    const details = [
        { label: "Category", value: product.category },
        ...(product.attributes ? Object.entries(product.attributes).map(([key, val]) => ({
            label: formatLabel(key),
            value: formatValue(val),
        })) : [])
    ];

    const imageList = product.images && product.images.length > 0 
        ? product.images 
        : (product.image ? [product.image] : []);
    
    const currentImageIndex = selectedImage ? Math.max(0, imageList.indexOf(selectedImage)) : 0;

    return (
        <div className={styles.page}>
            <Dialog
                isOpen={dialogState.isOpen}
                title={dialogState.title}
                message={dialogState.message}
                type={dialogState.type}
                onConfirm={dialogState.onConfirm}
                onCancel={() => setDialogState(prev => ({ ...prev, isOpen: false }))}
            />
            <PhotoLightbox 
                isOpen={isLightboxOpen}
                images={imageList}
                initialIndex={currentImageIndex}
                onClose={() => setIsLightboxOpen(false)}
            />
            <div className="container">
                {/* Breadcrumbs */}
                <div className={styles.breadcrumbs}>
                    <Link href="/">Home</Link>
                    <span>›</span>
                    <Link href="/listings">{product.category}</Link>
                    <span>›</span>
                    <span>{product.title}</span>
                </div>

                <div className={styles.layout}>
                    {/* Main Content (Left Column) */}
                    <div className={styles.mainContent}>
                        {/* Gallery */}
                        <div className={styles.gallery}>
                            <img 
                                src={selectedImage || product.image} 
                                alt={product.title} 
                                className={styles.mainImage} 
                                onClick={() => setIsLightboxOpen(true)}
                                style={{ cursor: 'zoom-in' }}
                            />
                            {product.images && product.images.length > 1 && (
                                <div className={styles.thumbnails}>
                                    {product.images.map((img, idx) => (
                                        <img
                                            key={idx}
                                            src={img}
                                            alt={`${product.title} ${idx + 1}`}
                                            className={`${styles.thumbnail} ${selectedImage === img ? styles.activeThumb : ''}`}
                                            onClick={() => setSelectedImage(img)}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Info Section */}
                        <div className={styles.infoSection}>
                            <div className={styles.infoHeader}>
                                <div>
                                    <h1 className={styles.title}>{product.title}</h1>
                                    <div className={styles.meta}>
                                        <span>📍 {product.location}</span>
                                        {product.address && <span>🏢 {product.address}</span>}
                                        <span>🕒 Listing date: {product.time}</span>
                                    </div>
                                </div>
                                <div className={styles.price}>{product.price}</div>
                            </div>

                            <hr className={styles.sidebarDivider} style={{ margin: '1.5rem 0' }} />

                            <div className={styles.actions}>
                                <button
                                    className={`${styles.actionBtn} ${favorites.includes(product.id) ? styles.active : ''}`}
                                    onClick={() => {
                                        if (!user) {
                                            setDialogState({
                                                isOpen: true,
                                                title: "Sign In Required",
                                                message: "Please sign in to save this listing.",
                                                type: 'confirm',
                                                onConfirm: () => {
                                                    setDialogState(prev => ({ ...prev, isOpen: false }));
                                                    router.push(`/login?returnTo=/product/${product.id}`);
                                                }
                                            });
                                            return;
                                        }
                                        toggleFavorite(product.id);
                                    }}
                                >
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill={favorites.includes(product.id) ? "#ef4444" : "none"}
                                        stroke={favorites.includes(product.id) ? "#ef4444" : "currentColor"}
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                                    </svg>
                                    {favorites.includes(product.id) ? "Saved" : "Save"}
                                </button>
                                <button className={styles.actionBtn} onClick={handleShare}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                                    Share
                                </button>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className={styles.detailsCard}>
                            <h2 className={styles.sectionHeading}>Details</h2>
                            <div className={styles.detailsGrid}>
                                {details.map((detail, idx) => (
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
                                {product.description ? (
                                    <div className={styles.preWrap}>{product.description}</div>
                                ) : (
                                    <p>No description provided.</p>
                                )}
                            </div>
                        </div>

                        {/* YouTube Video */}
                        {product.youtube_video_url && (
                            <div className={styles.descriptionCard}>
                                <h2 className={styles.sectionHeading}>Video Walkthrough</h2>
                                <div className={styles.videoWrapper}>
                                    <iframe
                                        width="100%"
                                        height="400"
                                        src={`https://www.youtube.com/embed/${product.youtube_video_url.split('v=')[1]?.split('&')[0] || product.youtube_video_url.split('/').pop()}`}
                                        title="YouTube video player"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        className={styles.videoPlayer}
                                    ></iframe>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar (Right Column) */}
                    <aside className={styles.sidebar}>
                        {/* Seller Card */}
                        <div className={styles.card}>
                            <div className={styles.sellerProfile}>
                                <div className={styles.avatar}>{product.seller?.initials || product.seller?.name?.[0] || 'U'}</div>
                                <div className={styles.sellerInfo}>
                                    <h3>
                                        {product.seller?.name || 'Anonymous User'}
                                        {product.seller?.isVerified && <VerificationBadge />}
                                    </h3>
                                    <p className={styles.sellerMeta}>Member since {product.seller?.memberSince || '2026'}</p>
                                </div>
                            </div>

                            <hr className={styles.sidebarDivider} style={{ marginBottom: '1.5rem' }} />

                            <Link
                                href={`/messages?userId=${product.user_id}&adId=${product.id}`}
                                className={styles.btnPrimary}
                                style={{ textAlign: 'center', display: 'block', textDecoration: 'none', marginBottom: '12px' }}
                                onClick={handleSendMessage}
                            >
                                Send Message
                            </Link>
                            <button className={styles.btnSecondary} onClick={handleShowPhone}>
                                {showPhone ? `📞 ${product.phone || "No phone provided"}` : "📞 Show Phone Number"}
                            </button>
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

            {/* Sticky Contact Bar for Mobile */}
            <div className={styles.stickyContactBar}>
                <button 
                    className={`${styles.stickyBtn} ${styles.stickySecondary}`} 
                    onClick={handleShowPhone}
                >
                    {showPhone ? `📞 ${product.phone || "N/A"}` : "📞 Call"}
                </button>
                <button 
                    className={`${styles.stickyBtn} ${styles.stickyPrimary}`} 
                    onClick={handleSendMessage}
                >
                    💬 Message
                </button>
            </div>
        </div >
    );
}
