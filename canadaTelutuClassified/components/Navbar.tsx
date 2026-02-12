"use client";

import { useState, useRef, useEffect } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import styles from "./Navbar.module.css";
import { FaBars, FaXmark, FaMagnifyingGlass, FaPlus } from "react-icons/fa6";
import { useAppContext } from "@/context/AppContext";
import { getUnreadMessageCount } from "@/lib/db/chat";
import { getLocations, Province } from "@/lib/db/locations";
import Fuse from "fuse.js";

export default function Navbar() {
    const { user, signOut, listings, showConfirm, unreadCount } = useAppContext();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState("All Cities");
    const [locations, setLocations] = useState<Province[]>([]);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const searchRef = useRef<HTMLFormElement>(null);
    const router = useRouter();

    // Get display name and initial safely
    const displayName = user?.user_metadata?.full_name || user?.email || user?.phone || "User";
    const initial = displayName[0]?.toUpperCase() || "U";

    // Search State
    const [searchQuery, setSearchQuery] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    // Initialize Fuse for suggestions
    const fuse = new Fuse(listings || [], {
        keys: ['title', 'category'],
        threshold: 0.3,
    });

    // Close suggestions/dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Fetch suggestions
    useEffect(() => {
        if (searchQuery.trim().length > 1) {
            const results = fuse.search(searchQuery, { limit: 5 });
            const unique = Array.from(new Set(results.map(r => r.item.title)));
            setSuggestions(unique);
        } else {
            setSuggestions([]);
        }
    }, [searchQuery, listings]);

    // Load recent searches
    useEffect(() => {
        const saved = localStorage.getItem('recentSearches');
        if (saved) {
            try {
                setRecentSearches(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse recent searches", e);
            }
        }
    }, []);

    const addToRecent = (term: string) => {
        if (!term.trim()) return;
        const saved = localStorage.getItem('recentSearches');
        let current: string[] = saved ? JSON.parse(saved) : [];
        current = [term, ...current.filter(t => t.toLowerCase() !== term.toLowerCase())].slice(0, 5);
        localStorage.setItem('recentSearches', JSON.stringify(current));
        setRecentSearches(current);
    };

    const handleSearchSubmit = (e?: React.FormEvent, term: string = searchQuery) => {
        if (e) e.preventDefault();
        if (term.trim()) {
            addToRecent(term);
            setShowSuggestions(false);
            router.push(`/listings?q=${encodeURIComponent(term)}`);
        }
    };

    // Fetch locations from database
    useEffect(() => {
        async function fetchLocations() {
            const data = await getLocations();
            setLocations(data);
        }
        fetchLocations();
    }, []);

    // Load selected location from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('selectedLocation');
        if (saved) setSelectedLocation(saved);
    }, []);

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.left}>
                    <NextLink href="/" className={styles.logo}>
                        <img src="/logo.png" alt="Canada Telugu Classifieds Logo" className={styles.logoImg} />
                        <span className={styles.appName}>Canada Telugu Classifieds</span>
                    </NextLink>
                </div>

                <div className={`${styles.center} ${isMobileSearchOpen ? styles.showMobileSearch : ""}`}>
                    <form
                        ref={searchRef}
                        className={styles.navSearch}
                        onSubmit={handleSearchSubmit}
                    >
                        {isMobileSearchOpen && (
                            <button
                                type="button"
                                className={styles.closeSearchBtn}
                                onClick={() => setIsMobileSearchOpen(false)}
                            >
                                <FaXmark />
                            </button>
                        )}
                        <div className={styles.searchInputWrapper}>
                            <input
                                type="text"
                                placeholder="Search listings..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setShowSuggestions(true);
                                }}
                                onFocus={() => setShowSuggestions(true)}
                                className={styles.navSearchInput}
                            />
                            <button type="submit" className={styles.navSearchBtn}>
                                <FaMagnifyingGlass />
                            </button>
                        </div>

                        {showSuggestions && (searchQuery.length > 0 || recentSearches.length > 0) && (
                            <div className={styles.suggestionsDropdown}>
                                {searchQuery.trim().length === 0 && recentSearches.length > 0 && (
                                    <div className={styles.suggestionGroup}>
                                        <div className={styles.suggestionHeader}>Recent Searches</div>
                                        {recentSearches.map((term, index) => (
                                            <div
                                                key={index}
                                                className={styles.suggestionItem}
                                                onClick={() => handleSearchSubmit(undefined, term)}
                                            >
                                                🕒 {term}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {suggestions.length > 0 && (
                                    <div className={styles.suggestionGroup}>
                                        <div className={styles.suggestionHeader}>Suggestions</div>
                                        {suggestions.map((term, index) => (
                                            <div
                                                key={index}
                                                className={styles.suggestionItem}
                                                onClick={() => handleSearchSubmit(undefined, term)}
                                            >
                                                🔍 {term}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </form>
                </div>

                <div className={styles.right}>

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
                                        <NextLink href="/profile" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>Profile</NextLink>
                                        <NextLink href="/my-ads" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>My Ads</NextLink>
                                        <NextLink href="/messages" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>Messages</NextLink>
                                        <NextLink href="/my-orders" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>My Orders</NextLink>
                                        <div className={styles.divider}></div>
                                        <button
                                            onClick={() => {
                                                setIsDropdownOpen(false);
                                                showConfirm(
                                                    "Log Out",
                                                    "Are you sure you want to log out?",
                                                    async () => {
                                                        await signOut();
                                                        router.push('/');
                                                    }
                                                );
                                            }}
                                            className={`${styles.dropdownItem} ${styles.logoutBtn}`}
                                        >
                                            Log Out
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
                        onClick={() => router.push('/messages')}
                    >
                        <span className={styles.notifIcon}>💬</span>
                        {unreadCount > 0 && (
                            <span className={styles.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>
                        )}
                    </div>
                    <NextLink href="/post-ad" className={styles.postButton}>
                        <FaPlus className={styles.plus} />
                        <span>Post Ad</span>
                    </NextLink>

                    <button
                        className={styles.mobileSearchToggle}
                        onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                    >
                        <FaMagnifyingGlass />
                    </button>

                    <button
                        className={styles.hamburger}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <FaXmark /> : <FaBars />}
                    </button>
                </div>

                {/* Mobile Menu Overlay */}
                <div className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.mobileMenuOpen : ""}`}>
                    <div className={styles.mobileMenuContent}>
                        {user ? (
                            <div className={styles.mobileUserHeader}>
                                <div className={styles.avatarLarge}>{initial}</div>
                                <div className={styles.mobileUserInfo}>
                                    <strong>{displayName}</strong>
                                    <span>{user.email}</span>
                                </div>
                            </div>
                        ) : (
                            <div className={styles.mobileAuthLinks}>
                                <NextLink href="/login" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>Login</NextLink>
                                <NextLink href="/signup" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>Sign Up</NextLink>
                            </div>
                        )}

                        <div className={styles.mobileNavLinks}>
                            <NextLink href="/" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>Home</NextLink>
                            <NextLink href="/listings" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>Browse All</NextLink>
                            {user && (
                                <>
                                    <div className={styles.mobileDivider}></div>
                                    <NextLink href="/profile" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>Profile</NextLink>
                                    <NextLink href="/my-ads" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>My Ads</NextLink>
                                    <NextLink href="/messages" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>Messages</NextLink>
                                    <NextLink href="/my-orders" className={styles.mobileMenuLink} onClick={() => setIsMobileMenuOpen(false)}>My Orders</NextLink>
                                    <div className={styles.mobileDivider}></div>
                                    <button
                                        onClick={() => {
                                            setIsMobileMenuOpen(false);
                                            showConfirm(
                                                "Log Out",
                                                "Are you sure you want to log out?",
                                                async () => {
                                                    await signOut();
                                                    router.push('/');
                                                }
                                            );
                                        }}
                                        className={`${styles.mobileMenuLink} ${styles.logoutBtn}`}
                                    >
                                        Log Out
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav >
    );
}
