"use client";

import { useState } from "react";
import styles from "./CategoryShortcuts.module.css";
import Link from "next/link";
import CategoryPopup from "./CategoryPopup";

const shortcuts = [
    { title: "Real Estate", icon: "🏠", link: "/real-estate", type: "link" },
    { title: "Buy/Sell", icon: "🛒", link: "#", type: "popup" },
    { title: "Services", icon: "🛠️", link: "/real-estate?q=Services", type: "link" },
    { title: "Jobs", icon: "💼", link: "/real-estate?q=Jobs", type: "link" },
    { title: "Events", icon: "📅", link: "/real-estate?q=Events", type: "link" },
];

export default function CategoryShortcuts() {
    const [isPopupOpen, setIsPopupOpen] = useState(false);

    return (
        <div className={styles.wrapper}>
            <div className="container">
                <div className={styles.grid}>
                    {shortcuts.map((item, idx) => (
                        item.type === "popup" ? (
                            <div
                                key={idx}
                                className={styles.card}
                                onClick={() => setIsPopupOpen(true)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className={styles.icon}>{item.icon}</div>
                                <span className={styles.title}>{item.title}</span>
                            </div>
                        ) : (
                            <Link href={item.link} key={idx} className={styles.card}>
                                <div className={styles.icon}>{item.icon}</div>
                                <span className={styles.title}>{item.title}</span>
                            </Link>
                        )
                    ))}
                </div>
            </div>

            <CategoryPopup
                isOpen={isPopupOpen}
                onClose={() => setIsPopupOpen(false)}
            />
        </div>
    );
}
