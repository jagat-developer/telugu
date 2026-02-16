"use client";

import styles from "./Hero.module.css";

import { useAppContext } from "@/context/AppContext";

export default function Hero() {
    const { siteSettings } = useAppContext();
    const bgStyle = siteSettings?.home_banner_url ? { backgroundImage: `url('${siteSettings.home_banner_url}')` } : {};

    return (
        <section className={styles.sectionWrapper}>
            <div className="container" style={{ padding: 0 }}> {/* Custom container handling */}
                <div className={styles.hero} style={bgStyle}>
                    <div className={styles.overlay}></div>
                    <div className={styles.content}>
                        <h1 className={styles.title}>
                            Canada Telugu Classifieds
                        </h1>
                        <h2 className={styles.subtitle}>
                            (మన కమ్యూనిటీ మన ప్లాట్‌ఫామ్)
                        </h2>
                        <p className={styles.description}>
                            Buy, sell, rent, and connect with locals easily across Canada.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
