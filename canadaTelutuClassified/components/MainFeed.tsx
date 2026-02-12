"use client";

import styles from "./MainFeed.module.css";
import ListingCardV2 from "./ListingCardV2";
import FilterSidebar from "./FilterSidebar";
import { useAppContext } from "@/context/AppContext";
import { useEffect, useRef, useState, useMemo } from "react";
import Link from "next/link";

const ITEMS_PER_PAGE = 12;

export default function MainFeed() {
    const { listings, trackImpression } = useAppContext();
    const [sortBy, setSortBy] = useState<string>('newest');
    const [currentPage, setCurrentPage] = useState(1);

    const filteredListings = useMemo(() => {
        let result = [...listings];

        // Sorting
        result.sort((a, b) => {
            if (sortBy === 'price-asc') {
                return a.price_amount - b.price_amount;
            }
            if (sortBy === 'price-desc') {
                return b.price_amount - a.price_amount;
            }
            // default: newest first
            return 0;
        });

        return result;
    }, [listings, sortBy]);

    // Reset pagination when sort changes
    useEffect(() => {
        setCurrentPage(1);
    }, [sortBy]);

    const totalPages = Math.ceil(filteredListings.length / ITEMS_PER_PAGE);
    const displayListings = filteredListings.slice(
        0,
        currentPage * ITEMS_PER_PAGE
    );
    const trackedRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        if (displayListings.length > 0) {
            const newIds = displayListings
                .map(l => l.id)
                .filter(id => !trackedRef.current.has(id));

            if (newIds.length > 0) {
                trackImpression(newIds);
                newIds.forEach(id => trackedRef.current.add(id));
            }
        }
    }, [displayListings, trackImpression]);

    return (
        <section className={styles.section}>
            <div className="container">
                <div className={styles.layout}>
                    {/* Sidebar */}
                    <div className={styles.sidebar}>
                        <FilterSidebar />
                        <div className={styles.adPlaceholder} style={{ marginTop: '20px' }}>
                            Advertisement
                        </div>
                    </div>

                    {/* Main Grid */}
                    <div className={styles.mainContent}>
                        <div className={styles.contentHeader}>
                            <h2>Fresh Finds</h2>
                            <div className={styles.sort}>
                                <span>Sort by:</span>
                                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                    <option value="newest">Newest First</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                </select>
                            </div>
                        </div>

                        {displayListings.length > 0 ? (
                            <>
                                <div className={styles.grid}>
                                    {displayListings.map((item) => (
                                        <ListingCardV2 key={item.id} {...item} />
                                    ))}
                                </div>

                                {currentPage < totalPages && (
                                    <div className={styles.loadMoreWrapper}>
                                        <button
                                            className={styles.loadMoreBtn}
                                            onClick={() => setCurrentPage(prev => prev + 1)}
                                        >
                                            Load More Listings
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className={styles.noResults}>
                                <div className={styles.noResultsIcon}>🔍</div>
                                <h3>No listings found</h3>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
