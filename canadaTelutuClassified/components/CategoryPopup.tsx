"use client";

import { useState } from "react";
import styles from "./CategoryPopup.module.css";
import { CATEGORIES } from "@/lib/categoriesData";
import Link from "next/link";

interface CategoryPopupProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CategoryPopup({ isOpen, onClose }: CategoryPopupProps) {
    const [activeCat, setActiveCat] = useState<string | null>(null);

    if (!isOpen) return null;

    const buySellCategory = CATEGORIES.find(c => c.id === "buysell");
    const subCategories = buySellCategory?.subCategories || [];
    const selectedSub = subCategories.find(s => s.label === activeCat);

    const handleBack = () => setActiveCat(null);

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#64748b' }}>CATEGORIES</span>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                <div className={styles.content}>
                    {!activeCat ? (
                        <>
                            <Link href="/buy-sell" className={styles.seeAll} onClick={onClose}>
                                See all in Buy & Sell
                            </Link>
                            <div className={styles.categoryList}>
                                {subCategories.map((sub, idx) => (
                                    <div
                                        key={idx}
                                        className={styles.categoryItem}
                                        onClick={() => setActiveCat(sub.label)}
                                    >
                                        <span className={styles.itemLabel}>{sub.label}</span>
                                        <svg className={styles.chevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className={styles.backHeader} onClick={handleBack}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                                <h3>{activeCat}</h3>
                            </div>
                            <div className={styles.subList}>
                                {selectedSub?.subItems.map((item, i) => (
                                    <Link
                                        key={i}
                                        href={`/real-estate?q=${encodeURIComponent(item)}`}
                                        className={styles.subItem}
                                        onClick={onClose}
                                    >
                                        {item}
                                    </Link>
                                ))}
                                {selectedSub?.subItems.length === 0 && (
                                    <Link
                                        href={`/real-estate?q=${encodeURIComponent(selectedSub.label)}`}
                                        className={styles.subItem}
                                        onClick={onClose}
                                    >
                                        View all {selectedSub.label}
                                    </Link>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
