"use client";

import styles from "./Hero.module.css";

export default function Hero() {
    return (
        <section className={styles.hero}>
            <div className={styles.overlay}></div>
            <div className={styles.content}>
                {/* <h1 className={styles.title}>Canada Telugu Classifieds (మన కమ్యూనిటీ మన ప్లాటుఫామ్)</h1> */}
                {/* <p className={styles.subtitle}>Buy, sell, rent, and connect with locals easily across Canada.</p> */}
            </div>
        </section>
    );
}
