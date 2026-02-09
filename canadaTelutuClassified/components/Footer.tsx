"use client";

import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import styles from "./Footer.module.css";

export default function Footer() {
    const { categories } = useAppContext();

    return (
        <footer className={styles.footer}>
            <div className="container">
                <div className={styles.grid}>
                    <div className={styles.column}>
                        <h4>ABOUT US</h4>
                        <p className={styles.description}>
                            Canada Telugu Classifieds is the trusted community marketplace for buying, selling, and connecting with locals.
                        </p>
                        <div className={styles.socials}>
                            <Link href="#" className={styles.socialIcon}>f</Link>
                            <Link href="#" className={styles.socialIcon}>t</Link>
                            <Link href="#" className={styles.socialIcon}>in</Link>
                        </div>
                    </div>

                    <div className={styles.column}>
                        <h4>CATEGORIES</h4>
                        <div className={styles.links}>
                            {categories.slice(0, 5).map(cat => (
                                <Link
                                    key={cat.id}
                                    href={`/real-estate?q=${cat.label}`}
                                    className={styles.link}
                                >
                                    {cat.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className={styles.column}>
                        <h4>SUPPORT</h4>
                        <div className={styles.links}>
                            <Link href="#" className={styles.link}>Help Center</Link>
                            <Link href="#" className={styles.link}>Safety Tips</Link>
                            <Link href="#" className={styles.link}>Contact Us</Link>
                            <Link href="#" className={styles.link}>Terms of Service</Link>
                        </div>
                    </div>

                    <div className={styles.column}>
                        <h4>DOWNLOAD APP</h4>
                        <div className={styles.appLinks}>
                            <button className={styles.appButton}>
                                <span>Download on the</span>
                                <strong>App Store</strong>
                            </button>
                            <button className={styles.appButton}>
                                <span>GET IT ON</span>
                                <strong>Google Play</strong>
                            </button>
                        </div>
                    </div>
                </div>

                <div className={styles.bottom}>
                    <p>© {new Date().getFullYear()} Canada Telugu Classifieds. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
