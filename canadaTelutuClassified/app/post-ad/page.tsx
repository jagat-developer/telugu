
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./PostAd.module.css";

const categories = [
    { id: "housing", label: "Housing", icon: "🏠" },
    { id: "jobs", label: "Jobs", icon: "💼" },
    { id: "buysell", label: "Buy & Sell", icon: "🏷️" },
    { id: "services", label: "Services", icon: "🛠️" },
    { id: "community", label: "Community", icon: "👥" },
    { id: "events", label: "Events", icon: "📅" },
];

export default function PostAdPage() {
    const [selectedCat, setSelectedCat] = useState("housing");
    const [bedrooms, setBedrooms] = useState("1");

    return (
        <>
            <Navbar />
            <main className={styles.page}>
                <div className="container">
                    <div className={styles.header}>
                        <h1>Post a New Ad</h1>
                        <p>Reach thousands of buyers and sellers in the community today.</p>
                    </div>

                    <div className={styles.formContainer}>
                        {/* Step 1: Category */}
                        <section className={styles.card}>
                            <div className={styles.stepHeader}>
                                <div className={styles.stepNumber}>1</div>
                                <h2>Select Category</h2>
                            </div>
                            <div className={styles.categoryGrid}>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        className={`${styles.catBtn} ${selectedCat === cat.id ? styles.catBtnActive : ""}`}
                                        onClick={() => setSelectedCat(cat.id)}
                                    >
                                        <span className={styles.catIcon}>{cat.icon}</span>
                                        <span className={styles.catLabel}>{cat.label}</span>
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Step 2: Details */}
                        <section className={styles.card}>
                            <div className={styles.stepHeader}>
                                <div className={styles.stepNumber}>2</div>
                                <h2>Ad Details</h2>
                            </div>
                            <div className={styles.formGrid}>
                                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                    <label className={styles.label}>Ad Title</label>
                                    <input type="text" className={styles.input} placeholder="e.g., 2 Bedroom Apartment for Rent" />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Sub-Category</label>
                                    <select className={styles.select}>
                                        <option>Select a sub-category</option>
                                        <option>Apartments & Condos</option>
                                        <option>Basements</option>
                                        <option>Rooms for Rent</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Price</label>
                                    <div className={styles.priceWrapper}>
                                        <span className={styles.currencySymbol}>$</span>
                                        <input type="text" className={`${styles.input} ${styles.inputPrice}`} placeholder="0.00" />
                                        <span style={{ marginLeft: '1rem', color: '#718096', fontSize: '0.85rem' }}>CAD</span>
                                    </div>
                                    <label className={styles.checkbox}>
                                        <input type="checkbox" /> Contact for price
                                    </label>
                                </div>

                                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                    <label className={styles.label}>Bedrooms</label>
                                    <div className={styles.toggleGroup}>
                                        {["Studio", "1", "2", "3+"].map((num) => (
                                            <button
                                                key={num}
                                                className={`${styles.toggleBtn} ${bedrooms === num ? styles.toggleBtnActive : ""}`}
                                                onClick={() => setBedrooms(num)}
                                            >
                                                {num}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                    <label className={styles.label}>Description</label>
                                    <div className={styles.toolbarBox} style={{ background: '#f8fafc', padding: '0.5rem', border: '1px solid #e2e8f0', borderBottom: 'none', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>
                                        <span style={{ marginRight: '1rem', fontWeight: 'bold', cursor: 'pointer' }}>B</span>
                                        <span style={{ marginRight: '1rem', fontStyle: 'italic', cursor: 'pointer' }}>I</span>
                                        <span style={{ cursor: 'pointer' }}>≡</span>
                                    </div>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Describe your item or service in detail..."
                                        style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, minHeight: '150px' }}
                                    ></textarea>
                                </div>
                            </div>
                        </section>

                        {/* Step 3: Photos */}
                        <section className={styles.card}>
                            <div className={styles.stepHeader}>
                                <div className={styles.stepNumber}>3</div>
                                <h2>Upload Photos</h2>
                            </div>
                            <div className={styles.uploadZone}>
                                <div className={styles.uploadIcon}>☁️</div>
                                <p className={styles.uploadText}>Click to upload or drag and drop</p>
                                <p className={styles.uploadInfo}>SVG, PNG, JPG or GIF (max. 10MB)</p>
                            </div>
                            <div className={styles.previewGrid}>
                                <div style={{ position: 'relative' }}>
                                    <img src="/listing-1.png" className={styles.previewImg} alt="Preview" />
                                    <div style={{ position: 'absolute', bottom: '0', left: '0', right: '0', background: 'rgba(0,0,0,0.5)', color: 'white', fontSize: '0.7rem', textAlign: 'center', padding: '2px' }}>Cover Photo</div>
                                </div>
                                <img src="/listing-2.png" className={styles.previewImg} alt="Preview" />
                            </div>
                        </section>

                        {/* Step 4: Location */}
                        <section className={styles.card}>
                            <div className={styles.stepHeader}>
                                <div className={styles.stepNumber}>4</div>
                                <h2>Location & Contact</h2>
                            </div>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>City or Postal Code</label>
                                    <input type="text" className={styles.input} defaultValue="Toronto, ON" />
                                    <div className={styles.mapBox}>
                                        <img src="/map-placeholder.png" className={styles.mapPlaceholder} alt="Map" />
                                        <button className={styles.mapBtn}>Set specific location</button>
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                                        <label className={styles.label}>Contact Name</label>
                                        <input type="text" className={styles.input} defaultValue="John Doe" />
                                    </div>
                                    <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                                        <label className={styles.label}>Email</label>
                                        <input type="email" className={styles.input} defaultValue="john.doe@example.com" />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Phone Number</label>
                                        <input type="text" className={styles.input} placeholder="(555) 000-0000" />
                                        <label className={styles.checkbox}>
                                            <input type="checkbox" /> Hide phone number on listing
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Action Buttons */}
                        <div className={styles.actions}>
                            <button className={styles.btnSec}>Preview Ad</button>
                            <button className={styles.btnPri}>🚀 Publish Now</button>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}
