"use client";

import { useState } from "react";
import styles from "./CategoryShortcuts.module.css";
import Link from "next/link";
import CategoryPopup from "./CategoryPopup";

const shortcuts = [
    { id: "buysell", title: "Buy/Sell", icon: "🛒", type: "popup" },
    { id: "housing", title: "Real Estate", icon: "🏠", type: "popup" },
    { id: "services", title: "Services", icon: "🛠️", type: "popup" },
    { id: "jobs", title: "Jobs", icon: "💼", type: "popup" },
    { id: "events", title: "Events", icon: "📅", type: "popup" },
];

export default function CategoryShortcuts() {
    const [openCatId, setOpenCatId] = useState<string | null>(null);

    return (
        <div className={styles.wrapper}>
            <div className="container">
                <h2 className={styles.sectionTitle}>Categories</h2>
                <div className={styles.grid}>
                    {shortcuts.map((item, idx) => (
                        <div
                            key={idx}
                            className={styles.card}
                            onClick={() => setOpenCatId(item.id)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className={styles.icon}>{item.icon}</div>
                            <span className={styles.title}>{item.title}</span>
                        </div>
                    ))}
                </div>
            </div>

            <CategoryPopup
                categoryId={openCatId}
                onClose={() => setOpenCatId(null)}
            />
        </div>
    );
}
