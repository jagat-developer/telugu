"use client";

import { useState, useRef, useEffect } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import styles from "./Navbar.module.css";
import { useAppContext } from "@/context/AppContext";
import { getUnreadMessageCount } from "@/lib/db/chat";
import { getLocations, Province } from "@/lib/db/locations";

export default function Navbar() {
    const { user, signOut } = useAppContext();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [selectedLocation, setSelectedLocation] = useState("All Cities");
    const [locations, setLocations] = useState<Province[]>([]);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Get display name and initial safely
    const displayName = user?.user_metadata?.full_name || user?.email || user?.phone || "User";
    const initial = displayName[0]?.toUpperCase() || "U";

    // Fetch locations from database
    useEffect(() => {
        async function fetchLocations() {
            const data = await getLocations();
            setLocations(data);
        }
        fetchLocations();
    }, []);

    // Fetch unread message count
    useEffect(() => {
        async function fetchUnreadCount() {
            if (user?.id) {
                const count = await getUnreadMessageCount(user.id);
                setUnreadCount(count);
            }
        }
        fetchUnreadCount();
        // Refresh every 30 seconds
        const interval = setInterval(fetchUnreadCount, 30000);
        return () => clearInterval(interval);
    }, [user]);

    // Load selected location from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('selectedLocation');
        if (saved) setSelectedLocation(saved);
    }, []);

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

    const handleLocationChange = (newLocation: string) => {
        setSelectedLocation(newLocation);
        localStorage.setItem('selectedLocation', newLocation);
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // In a real app, upload to storage and update user metadata
            alert("Photo upload functionality would happen here. File: " + file.name);
        }
    };

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.left}>
                    <NextLink href="/" className={styles.logo}>
                        <img src="/logo.png" alt="Canada Telugu Classifieds Logo" className={styles.logoImg} />
                        <span className={styles.appName}>Canada Telugu Classifieds</span>
                    </NextLink>
                </div>

                <div className={styles.right}>
                    <div className={styles.locationDropdown}>
                        <span className={styles.icon}>📍</span>
                        <select
                            className={styles.locationSelect}
                            value={selectedLocation}
                            onChange={(e) => handleLocationChange(e.target.value)}
                        >
                            <option value="All Cities">All Cities</option>
                            {locations.map((loc) => (
                                <option key={loc.id} value={loc.name}>
                                    {loc.name}
                                </option>
                            ))}
                        </select>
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
                                        <NextLink href="/dashboard?tab=messages" className={styles.dropdownItem}>Messages</NextLink>
                                        <NextLink href="/dashboard?tab=my-ads" className={styles.dropdownItem}>My Ads</NextLink>
                                        <NextLink href="/dashboard?tab=orders" className={styles.dropdownItem}>My Orders</NextLink>
                                        <NextLink href="/dashboard?tab=profile" className={styles.dropdownItem}>My Profile</NextLink>
                                        <NextLink href="/settings" className={styles.dropdownItem}>Account Settings</NextLink>
                                        <div className={styles.divider}></div>
                                        <button onClick={signOut} className={`${styles.dropdownItem} ${styles.logoutBtn}`}>Log Out</button>
                                    </div>
                                    <div className={styles.dropdownFooter}>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            style={{ display: 'none' }}
                                            accept="image/*"
                                            onChange={handlePhotoUpload}
                                        />
                                        <button
                                            className={styles.uploadBtn}
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            Upload profile photo
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <NextLink href="/login" className={styles.navLink}>Login</NextLink>
                    )}

                    <div
                        className={styles.notification}
                        onClick={() => router.push('/dashboard?tab=messages')}
                    >
                        <span className={styles.notifIcon}>💬</span>
                        {unreadCount > 0 && (
                            <span className={styles.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>
                        )}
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
