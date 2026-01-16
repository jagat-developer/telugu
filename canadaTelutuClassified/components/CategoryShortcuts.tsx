"use client";

import styles from "./CategoryShortcuts.module.css";
import Link from "next/link";

const shortcuts = [
    { title: "Real Estate", icon: "🏠", link: "/real-estate" },
    { title: "Buy/Sell", icon: "🛒", link: "/buy-sell" },
    { title: "Services", icon: "🛠️", link: "/services" },
    { title: "Jobs", icon: "💼", link: "/jobs" },
    { title: "Events", icon: "📅", link: "/events" },
];

export default function CategoryShortcuts() {
    return (
        <div className={styles.wrapper}>
            <div className="container">
                <div className={styles.grid}>

                    {shortcuts.map((item, idx) => (
                        <Link href={item.link} key={idx} className={styles.card}>
                            <div className={styles.icon}>{item.icon}</div>
                            <span className={styles.title}>{item.title}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
