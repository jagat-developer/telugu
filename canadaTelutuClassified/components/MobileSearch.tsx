"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaMagnifyingGlass } from "react-icons/fa6";
import styles from "./MobileSearch.module.css";

export default function MobileSearch() {
    const [query, setQuery] = useState("");
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/listings?q=${encodeURIComponent(query)}`);
        }
    };

    return (
        <div className={styles.container}>
            <form onSubmit={handleSubmit} className={styles.searchWrapper}>
                <div className={styles.searchIcon}>
                    <FaMagnifyingGlass />
                </div>
                <input
                    type="text"
                    placeholder="Search listings..."
                    className={styles.input}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </form>
        </div>
    );
}
