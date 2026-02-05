"use client";

import { useState, useRef, useEffect } from "react";
import NextLink from "next/link";
import styles from "./Navbar.module.css";
import { useAppContext } from "@/context/AppContext";

export default function Navbar() {
    const { user, signOut } = useAppContext();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Get display name and initial safely
    const displayName = user?.user_metadata?.full_name || user?.email || user?.phone || "User";
    const initial = displayName[0]?.toUpperCase() || "U";

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.left}>
                    <NextLink href="/" className={styles.logo}>
                        <img src="/logo.png" alt="Canada Telugu Classifieds Logo" className={styles.logoImg} />
                    </NextLink>
                </div>

                <div className={styles.right}>
                    <div className={styles.location}>
                        <span className={styles.icon}>📍</span>
                        <span>Toronto, ON</span>
                    </div>

                    {user ? (
                        <div className={styles.userSection} ref={dropdownRef}>
                            <div
                                className={styles.profileTrigger}
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            >
                                <div className={styles.avatarMini}>{initial}</div>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={`${styles.chevron} ${isDropdownOpen ? styles.rotated : ""}`}><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </div>

                            {isDropdownOpen && (
                                <div className={styles.profileDropdown}>
                                    <div className={styles.dropdownContent}>
                                        <div className={styles.dropdownHeader}>
                                            <strong>{displayName}</strong>
                                        </div>
                                        <div className={styles.divider}></div>
                                        <NextLink href="/messages" className={styles.dropdownItem}>Messages</NextLink>
                                        <NextLink href="/dashboard?tab=my-ads" className={styles.dropdownItem}>My Ads</NextLink>
                                        <NextLink href="/dashboard?tab=orders" className={styles.dropdownItem}>My Orders</NextLink>
                                        <NextLink href="/dashboard?tab=profile" className={styles.dropdownItem}>My Profile</NextLink>
                                        <NextLink href="/settings" className={styles.dropdownItem}>Account Settings</NextLink>
                                        <div className={styles.divider}></div>
                                        <button onClick={signOut} className={`${styles.dropdownItem} ${styles.logoutBtn}`}>Log Out</button>
                                    </div>
                                    <div className={styles.dropdownFooter}>
                                        <button className={styles.uploadBtn}>Upload profile photo</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <NextLink href="/login" className={styles.navLink}>Login</NextLink>
                    )}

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
