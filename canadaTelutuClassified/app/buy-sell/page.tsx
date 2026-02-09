"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./BuySell.module.css";
import { useAppContext } from "@/context/AppContext";
import Link from "next/link";

export default function BuySellPage() {
    const { categories } = useAppContext();
    const [activeSubCat, setActiveSubCat] = useState<string | null>(null);
    const buySellCategory = categories.find(c => c.id === "buysell");
    const subCategories = buySellCategory?.subCategories || [];

    const selectedSub = subCategories.find(s => s.label === activeSubCat);

    return (
        <div className={styles.page}>
            <Navbar />

            <header className={styles.header}>
                <div className="container">
                    <h1 className={styles.title}>
                        {activeSubCat ? activeSubCat : "Buy & Sell"}
                    </h1>
                    <p className={styles.description}>
                        {activeSubCat
                            ? `Exlpore specific items and subcategories in ${activeSubCat}`
                            : "The largest community marketplace for the Telugu community in Canada."}
                    </p>
                </div>
            </header>

            <main className="container">
                <div className={styles.contentWrapper}>
                    {activeSubCat && (
                        <button
                            className={styles.backBtn}
                            onClick={() => setActiveSubCat(null)}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                            Back to Categories
                        </button>
                    )}

                    {!activeSubCat ? (
                        <div className={styles.listContainer}>
                            <h2 className={styles.sectionTitle}>Browse Categories</h2>
                            <div className={styles.categoryList}>
                                {subCategories.map((sub, idx) => (
                                    <div
                                        key={idx}
                                        className={styles.listItem}
                                        onClick={() => setActiveSubCat(sub.label)}
                                    >
                                        <div className={styles.itemInfo}>
                                            <div className={styles.itemIcon}>🏷️</div>
                                            <div className={styles.itemText}>
                                                <span className={styles.itemLabel}>{sub.label}</span>
                                                <span className={styles.itemCount}>{sub.subItems?.length || 0} Subcategories</span>
                                            </div>
                                        </div>
                                        <div className={styles.itemAction}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className={styles.subGridContainer}>
                            <h2 className={styles.sectionTitle}>Select a Subcategory</h2>
                            <div className={styles.subItemsGrid}>
                                {(selectedSub?.subItems || []).map((item, i) => (
                                    <Link
                                        key={i}
                                        href={`/real-estate?q=${encodeURIComponent(item)}`}
                                        className={styles.subCard}
                                    >
                                        <div className={styles.subCardContent}>
                                            <h3>{item}</h3>
                                            <p>View all {item} listings</p>
                                        </div>
                                        <div className={styles.subCardArrow}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                                        </div>
                                    </Link>
                                ))}
                                {(selectedSub?.subItems?.length || 0) === 0 && (
                                    <div className={styles.noItems}>
                                        <p>No specific sub-items found. View all items in this category.</p>
                                        <Link href={`/real-estate?q=${encodeURIComponent(selectedSub?.label || '')}`} className={styles.btnPri}>
                                            Browse {selectedSub?.label}
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
