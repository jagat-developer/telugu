"use client";

import styles from "./Hero.module.css";

export default function Hero() {
    return (
        <section className={styles.hero}>
            <div className={styles.overlay}></div>
            <div className={styles.content}>
                <h1 className={styles.title}>Find what you need in your community</h1>
                <p className={styles.subtitle}>Buy, sell, rent, and connect with locals easily across Canada.</p>

                <div className={styles.searchContainer}>
                    <div className={styles.searchInputWrapper}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input type="text" placeholder="What are you looking for?" className={styles.input} />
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
                    <button className={styles.searchButton}>Search</button>
                </div>
            </div>
        </section>
    );
}
