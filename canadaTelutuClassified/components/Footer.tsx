"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import styles from "./Footer.module.css";
import { FaYoutube, FaXTwitter, FaInstagram, FaFacebook } from "react-icons/fa6";


export default function Footer() {
    const { categories } = useAppContext();
    const pathname = usePathname();
    const isHome = pathname === "/";

    if (!isHome) {
        return (
            <footer className={styles.footerMinimized}>
                <div className="container">
                    <div className={styles.minimizedContent}>
                        <div className={styles.followSection}>
                            <span className={styles.followLabel}>Follow Us</span>
                            <div className={styles.minimizedSocials}>
                                <Link href="https://youtube.com" target="_blank" className={styles.socialIcon}><FaYoutube /></Link>
                                <Link href="https://twitter.com" target="_blank" className={styles.socialIcon}><FaXTwitter /></Link>
                                <Link href="https://instagram.com" target="_blank" className={styles.socialIcon}><FaInstagram /></Link>
                                <Link href="https://facebook.com" target="_blank" className={styles.socialIcon}><FaFacebook /></Link>
                            </div>
                        </div>
                        <p className={styles.copyright}>© {new Date().getFullYear()} Canada Telugu Classifieds. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        );
    }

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
                            <Link href="https://youtube.com" target="_blank" className={styles.socialIcon}><FaYoutube /></Link>
                            <Link href="https://twitter.com" target="_blank" className={styles.socialIcon}><FaXTwitter /></Link>
                            <Link href="https://instagram.com" target="_blank" className={styles.socialIcon}><FaInstagram /></Link>
                            <Link href="https://facebook.com" target="_blank" className={styles.socialIcon}><FaFacebook /></Link>
                        </div>
                    </div>

                    <div className={styles.column}>
                        <h4>CATEGORIES</h4>
                        <div className={styles.links}>
                            {categories
                                .filter(cat => cat.label !== "Community")
                                .slice(0, 5)
                                .map(cat => (
                                    <Link
                                        key={cat.id}
                                        href={`/listings?q=${cat.label}`}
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
                </div>

                <div className={styles.bottom}>
                    <p>© {new Date().getFullYear()} Canada Telugu Classifieds. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
