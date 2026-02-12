"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import styles from "./Hero.module.css";
import { useAppContext } from "@/context/AppContext";
import Fuse from "fuse.js";

export default function Hero() {
    const { listings } = useAppContext();
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("all");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const router = useRouter();
    const searchRef = useRef<HTMLDivElement>(null);

    // Initialize Fuse for suggestions
    const fuse = new Fuse(listings, {
        keys: ['title', 'category'],
        threshold: 0.3,
    });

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

    useEffect(() => {
        // Close suggestions when clicking outside
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (query.trim().length > 1) {
            const results = fuse.search(query, { limit: 5 });
            const unique = Array.from(new Set(results.map(r => r.item.title)));
            setSuggestions(unique);
        } else {
            setSuggestions([]);
        }
    }, [query, listings]);

    const addToRecent = (term: string) => {
        if (!term.trim()) return;
        const saved = localStorage.getItem('recentSearches');
        let current: string[] = saved ? JSON.parse(saved) : [];
        current = [term, ...current.filter(t => t.toLowerCase() !== term.toLowerCase())].slice(0, 5);
        localStorage.setItem('recentSearches', JSON.stringify(current));
        setRecentSearches(current);
    };

    const handleSearch = (searchTerm: string = query) => {
        if (!searchTerm.trim()) return;

        addToRecent(searchTerm);
        setShowSuggestions(false);

        const params = new URLSearchParams();
        if (searchTerm.trim()) params.append("q", searchTerm);
        if (category !== "all") params.append("category", category);

        // Get location from localStorage
        const savedLocation = localStorage.getItem('selectedLocation');
        if (savedLocation && savedLocation !== 'All Cities') {
            params.append("location", savedLocation);
        }

        router.push(`/listings?${params.toString()}`);
    };

    return (
        <section className={styles.hero}>
            <div className={styles.overlay}></div>
            <div className={styles.content}>
                <h1 className={styles.title}>Canada Telugu Classifieds (మన కమ్యూనిటీ మన ప్లాటుఫామ్)</h1>
                <p className={styles.subtitle}>Buy, sell, rent, and connect with locals easily across Canada.</p>

                <div className={styles.searchContainer} ref={searchRef}>
                    <div className={styles.searchInputWrapper}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input
                            type="text"
                            placeholder="What are you looking for?"
                            className={styles.input}
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setShowSuggestions(true);
                            }}
                            onFocus={() => setShowSuggestions(true)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        />

                        {/* Suggestions / Recent Searches Dropdown */}
                        {showSuggestions && (
                            <div className={styles.suggestionsDropdown}>
                                {query.trim().length === 0 && recentSearches.length > 0 && (
                                    <div className={styles.suggestionGroup}>
                                        <div className={styles.suggestionHeader}>Recent Searches</div>
                                        {recentSearches.map((term, index) => (
                                            <div
                                                key={index}
                                                className={styles.suggestionItem}
                                                onClick={() => {
                                                    setQuery(term);
                                                    handleSearch(term);
                                                }}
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
                                                onClick={() => {
                                                    setQuery(term);
                                                    handleSearch(term);
                                                }}
                                            >
                                                🔍 {term}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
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

                    <button className={styles.searchButton} onClick={() => handleSearch()}>Search</button>
                </div>
            </div>
        </section>
    );
}
