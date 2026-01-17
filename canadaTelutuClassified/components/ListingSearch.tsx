"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./ListingSearch.module.css";

export default function ListingSearch() {
    const [query, setQuery] = useState("");
    const router = useRouter();

    const handleSearch = () => {
        router.push(`/real-estate?q=${encodeURIComponent(query)}`);
    };

    return (
        <div className={styles.searchContainer}>
            <div className={styles.searchBox}>
                <div className={styles.mainInput}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.icon}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input
                        type="text"
                        placeholder="Search for listings..."
                        className={styles.input}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    />
                </div>
                <button className={styles.searchBtn} onClick={handleSearch}>Find Results</button>
            </div>

            <div className={styles.popularTags}>
                <span className={styles.popularLabel}>Popular:</span>
                <div className={styles.tagsList}>
                    <button className={styles.tag} onClick={() => router.push("/real-estate?q=Apartments")}>Apartments</button>
                    <button className={styles.tag} onClick={() => router.push("/real-estate?q=Basement")}>Basement</button>
                    <button className={styles.tag} onClick={() => router.push("/real-estate?q=Condo")}>Condo</button>
                    <button className={styles.tag} onClick={() => router.push("/real-estate?q=Room")}>Room</button>
                </div>
            </div>
        </div>
    );
}
