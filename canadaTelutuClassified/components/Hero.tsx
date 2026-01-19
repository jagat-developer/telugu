"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Hero.module.css";

export default function Hero() {
    const [query, setQuery] = useState("");
    const router = useRouter();

    const handleSearch = () => {
        if (query.trim()) {
            router.push(`/real-estate?q=${encodeURIComponent(query)}`);
        } else {
            router.push("/real-estate");
        }
    };

    return (
        <section className={styles.hero}>
            <div className={styles.overlay}></div>
            <div className={styles.content}>
                <h1 className={styles.title}>Canada Telugu Classifieds (మన కమ్యూనిటీ మన ప్లాటుఫామ్)</h1>
                <p className={styles.subtitle}>Buy, sell, rent, and connect with locals easily across Canada.</p>

                <div className={styles.searchContainer}>
                    <div className={styles.searchInputWrapper}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input
                            type="text"
                            placeholder="What are you looking for?"
                            className={styles.input}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        />
                    </div>
                    <div className={styles.divider}></div>
                    <div className={styles.locationWrapper}>
                        <span className={styles.locIcon}>📍</span>
                        <select className={styles.select}>
                            <option>Toronto, ON</option>
                            <option>Vancouver, BC</option>
                            <option>Calgary, AB</option>
                        </select>
                    </div>
                    <button className={styles.searchButton} onClick={handleSearch}>Search</button>
                </div>
            </div>
        </section>
    );
}
