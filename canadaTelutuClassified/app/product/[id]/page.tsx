
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import styles from "./ProductDetail.module.css";
import Link from "next/link";

export default function ProductDetail({ params }: { params: { id: string } }) {
    // Mock data for the product
    const product = {
        id: params.id,
        title: "2018 Toyota Camry SE - Excellent Condition",
        price: "$18,500",
        location: "Mississauga, ON",
        timePublished: "Posted 2 hours ago",
        views: "1,245 views",
        mainImage: "/listing-2.png",
        thumbnails: ["/listing-2.png", "/listing-1.png", "/listing-3.png", "/listing-4.png"],
        details: [
            { label: "Make", value: "Toyota" },
            { label: "Model", value: "Camry" },
            { label: "Year", value: "2018" },
            { label: "Kilometers", value: "85,400 km" },
            { label: "Color", value: "Silver" },
            { label: "Transmission", value: "Automatic" },
            { label: "Fuel Type", value: "Gasoline" },
            { label: "Condition", value: "Used - Good" },
        ],
        description: [
            "Selling my 2018 Toyota Camry SE. The car is in excellent condition and has been regularly serviced at the dealership. I am the second owner, purchased it in 2020. It runs perfectly smooth and is great on gas.",
            "Recent maintenance includes:",
            "- New all-season tires installed last month",
            "- Oil change done 2 weeks ago",
            "- Brake pads replaced last service",
            "The interior is clean, non-smoker, no pets. Comes with winter mats and two key fobs. Safety certification included in the price. Price is slightly negotiable for serious buyers. Please contact me if you want to schedule a test drive."
        ],
        seller: {
            name: "Ravi Kumar",
            initials: "RK",
            memberSince: "Feb 2022",
            rating: "4.8",
            reviews: "12 reviews",
            responseTime: "Replies within 1 hour"
        }
    };

    const similarListings = [
        { id: "sim-1", image: "/listing-3.png", price: "$21,000", title: "2019 Honda Accord", location: "Brampton, ON", time: "Yesterday" },
        { id: "sim-2", image: "/listing-2.png", price: "$16,500", title: "2020 Hyundai Elantra", location: "Toronto, ON", time: "3 days ago" },
        { id: "sim-3", image: "/listing-1.png", price: "$14,800", title: "2017 Toyota Corolla", location: "Scarborough, ON", time: "5 hours ago" },
        { id: "sim-4", image: "/listing-4.png", price: "$17,200", title: "2018 Mazda 3 GS", location: "Etobicoke, ON", time: "1 week ago" },
    ];

    return (
        <>
            <Navbar />
            <div className={styles.page}>
                <div className="container">
                    {/* Breadcrumbs */}
                    <div className={styles.breadcrumbs}>
                        <Link href="/">Home</Link>
                        <span>›</span>
                        <Link href="/vehicles">Vehicles</Link>
                        <span>›</span>
                        <Link href="/cars">Cars</Link>
                        <span>›</span>
                        <span>{product.title.split(' - ')[0]}</span>
                    </div>

                    <div className={styles.layout}>
                        {/* Main Content */}
                        <div className={styles.mainContent}>
                            {/* Gallery */}
                            <div className={styles.gallery}>
                                <img src={product.mainImage} alt={product.title} className={styles.mainImage} />
                                <div className={styles.thumbnails}>
                                    {product.thumbnails.map((thumb, idx) => (
                                        <img key={idx} src={thumb} className={styles.thumbnail} alt={`Thumbnail ${idx + 1}`} />
                                    ))}
                                    <div className={`${styles.thumbnail} ${styles.moreThumbs}`} style={{ position: 'relative' }}>
                                        <img src={product.thumbnails[3]} className={styles.thumbnail} style={{ width: '100%', opacity: 0.3 }} alt="More" />
                                        <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 'bold' }}>+4</span>
                                    </div>
                                </div>
                            </div>

                            {/* Product Info */}
                            <div className={styles.infoSection}>
                                <div className={styles.infoHeader}>
                                    <div>
                                        <h1 className={styles.title}>{product.title}</h1>
                                        <div className={styles.meta}>
                                            <span>📍 {product.location}</span>
                                            <span>🕒 {product.timePublished}</span>
                                            <span>👁️ {product.views}</span>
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
                                    {product.details.map((detail, idx) => (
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
                                    {product.description.map((para, idx) => (
                                        para.startsWith("-") ? (
                                            <ul key={idx} className={styles.descriptionList}>
                                                <li>{para.substring(2)}</li>
                                            </ul>
                                        ) : (
                                            <p key={idx}>{para}</p>
                                        )
                                    ))}
                                </div>
                            </div>

                            {/* Location View */}
                            <div className={styles.locationCard}>
                                <h2 className={styles.sectionHeading}>Location</h2>
                                <div className={styles.mapPlaceholder}>
                                    <img src="/map-placeholder.png" alt="Map" className={styles.mapImg} />
                                    <div className={styles.mapOverlay}>
                                        <strong>{product.location}</strong>
                                        <p>L5M 2V8 (Approximate location)</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <aside className={styles.sidebar}>
                            {/* Seller Card */}
                            <div className={styles.card}>
                                <div className={styles.sellerProfile}>
                                    <div className={styles.avatar}>{product.seller.initials}</div>
                                    <div className={styles.sellerInfo}>
                                        <h3>{product.seller.name}</h3>
                                        <p className={styles.sellerMeta}>Member since {product.seller.memberSince}</p>
                                        <div className={styles.rating}>
                                            ⭐ {product.seller.rating} <span style={{ color: '#6c757d', fontWeight: 400 }}>({product.seller.reviews})</span>
                                        </div>
                                    </div>
                                </div>
                                <button className={styles.btnPrimary}>📧 Send Message</button>
                                <button className={styles.btnSecondary}>📞 Show Phone Number</button>
                                <div className={styles.responseTime}>
                                    ⚡ {product.seller.responseTime}
                                </div>
                            </div>

                            {/* Safety Tips */}
                            <div className={styles.card}>
                                <div className={styles.safetyTips}>
                                    <h3>🛡️ Safety Tips</h3>
                                    <ul className={styles.tipsList}>
                                        <li>• Avoid scams by meeting in person.</li>
                                        <li>• Never pay with anonymous payment services.</li>
                                        <li>• Check the item before you buy.</li>
                                    </ul>
                                    <Link href="#" className={styles.readMore}>Read all safety tips</Link>
                                </div>
                            </div>

                            <button className={styles.reportAd}>🚩 Report this ad</button>
                        </aside>
                    </div>

                    {/* Similar Listings */}
                    <div className={styles.similarSection}>
                        <div className="section-title">
                            <h2>Similar Listings</h2>
                        </div>
                        <div className={styles.similarGrid}>
                            {similarListings.map((listing, idx) => (
                                <ListingCard key={idx} {...listing} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
