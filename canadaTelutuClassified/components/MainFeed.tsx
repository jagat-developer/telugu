"use client";

import styles from "./MainFeed.module.css";
import ListingCardV2 from "./ListingCardV2";
import { useAppContext } from "@/context/AppContext";
import { useEffect, useRef } from "react";

export default function MainFeed() {
    const { listings, trackImpression } = useAppContext();
    const freshFinds = listings.slice(0, 6);
    const trackedRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        if (freshFinds.length > 0) {
            const newIds = freshFinds
                .map(l => l.id)
                .filter(id => !trackedRef.current.has(id));

            if (newIds.length > 0) {
                trackImpression(newIds);
                newIds.forEach(id => trackedRef.current.add(id));
            }
        }
    }, [freshFinds, trackImpression]);

    return (
        <section className={styles.section}>
            <div className="container">
                <div className={styles.layout}>
                    {/* Sidebar */}
                    <aside className={styles.sidebar}>
                        <div className={styles.filterCard}>
                            <div className={styles.filterHeader}>
                                <h3>Filters</h3>
                                <button className={styles.reset}>Reset</button>
                            </div>

                            <div className={styles.filterGroup}>
                                <h4>Category</h4>
                                <label><input type="checkbox" /> Real Estate</label>
                                <label><input type="checkbox" /> Buy/Sell</label>
                                <label><input type="checkbox" /> Services</label>
                                <label><input type="checkbox" /> Jobs</label>
                                <label><input type="checkbox" /> Events</label>
                            </div>

                            <div className={styles.filterGroup}>
                                <h4>Price Range</h4>
                                <div className={styles.priceInputs}>
                                    <input type="text" placeholder="Min" />
                                    <span>-</span>
                                    <input type="text" placeholder="Max" />
                                </div>
                            </div>
                        </div>

                        <div className={styles.adPlaceholder}>
                            Advertisement
                        </div>
                    </aside>

                    {/* Main Grid */}
                    <div className={styles.mainContent}>
                        <div className={styles.contentHeader}>
                            <h2>Fresh Finds</h2>
                            <div className={styles.sort}>
                                <span>Sort by:</span>
                                <select>
                                    <option>Newest First</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                </select>
                            </div>
                        </div>

                        <div className={styles.grid}>
                            {freshFinds.map((item) => (
                                <ListingCardV2 key={item.id} {...item} />
                            ))}
                        </div>

                        <button className={styles.loadMore}>Load More Listings</button>
                    </div>
                </div>
            </div>
        </section>
    );
}
