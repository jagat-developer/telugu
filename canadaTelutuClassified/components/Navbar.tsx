"use client";

import NextLink from "next/link";
import styles from "./Navbar.module.css";

export default function Navbar() {
    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.left}>
                    <NextLink href="/" className={styles.logo}>
                        <div className={styles.logoIcon}>C</div>
                        <span>Canada Telugu Classifieds</span>
                    </NextLink>
                </div>

                <div className={styles.right}>
                    <div className={styles.location}>
                        <span className={styles.icon}>📍</span>
                        <span>Toronto, ON</span>
                    </div>
                    <NextLink href="/login" className={styles.navLink}>Login</NextLink>
                    <div className={styles.notification}>
                        <span className={styles.notifIcon}>🔔</span>
                        <span className={styles.badge}>1</span>
                    </div>
                    <NextLink href="/post-ad" className={styles.postButton}>
                        <span className={styles.plus}>+</span>
                        Post Ad
                    </NextLink>
                </div>
            </div>
        </nav>
    );
}
