"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Hero.module.css";

export default function Hero() {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("all");
    const router = useRouter();

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (query.trim()) params.append("q", query);
        if (category !== "all") params.append("category", category);

        // Get location from localStorage
        const savedLocation = localStorage.getItem('selectedLocation');
        if (savedLocation && savedLocation !== 'All Cities') {
            params.append("location", savedLocation);
        }

        router.push(`/real-estate?${params.toString()}`);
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

                    <div className={styles.categoryWrapper}>
                        <div className={styles.catSelectData}>
                            <select
                                className={styles.select}
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="all">All Categories</option>
                                <option value="real-estate">Real Estate</option>
                                <option value="jobs">Jobs</option>
                                <option value="services">Services</option>
                                <option value="buy-sell">Buy & Sell</option>
                                <option value="events">Events</option>
                                <option value="personals">Personals</option>
                            </select>
                        </div>
                    </div>

                    <button className={styles.searchButton} onClick={handleSearch}>Search</button>
                </div>
            </div>
        </section>
    );
}
