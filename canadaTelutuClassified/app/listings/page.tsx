"use client";

import React, { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingSearch from "@/components/ListingSearch";
import FilterSidebar from "@/components/FilterSidebar";
import ListingCardV2 from "@/components/ListingCardV2";
import Pagination from "@/components/Pagination";
import styles from "../category.module.css";
import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { useSearchParams } from "next/navigation";
import { findCategoryPath } from "@/lib/categoriesData";
import Fuse from "fuse.js";

function ListingsContent() {
    const { listings } = useAppContext();
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    const categoryParam = searchParams.get("category") || "";
    const locationParam = searchParams.get("location") || "";

    const path = findCategoryPath(query || categoryParam);

    // Initialize Fuse
    const fuse = React.useMemo(() => new Fuse(listings, {
        keys: ['title', 'description', 'category', 'location', 'sub_category_label', 'address'],
        threshold: 0.3,
        ignoreLocation: true
    }), [listings]);

    const filteredListings = React.useMemo(() => {
        let results = listings;

        // 1. Fuzzy Search
        if (query) {
            const fuseResults = fuse.search(query);
            results = fuseResults.map(r => r.item);
        }

        // 2. Apply other filters
        return results.filter(l => {
            // Category Filter
            const matchesCategoryPath = path ? (
                (path.category && l.category_id === path.category.id) ||
                (path.subCategory && l.category.toLowerCase() === path.subCategory.label.toLowerCase()) ||
                (path.subItem && l.category.toLowerCase() === path.subItem.toLowerCase())
            ) : false;

            const matchesCategory = matchesCategoryPath || (!categoryParam ||
                l.category_id === categoryParam ||
                l.category.toLowerCase().includes(categoryParam.toLowerCase())
            );

            // Location Filter
            const matchesLocation = !locationParam ||
                l.location.toLowerCase().includes(locationParam.toLowerCase()) ||
                (l.province_code && l.province_code.toLowerCase() === locationParam.toLowerCase());

            return matchesCategory && matchesLocation;
        });
    }, [listings, query, categoryParam, locationParam, path, fuse]);

    return (
        <main className={styles.container}>
            <nav className={styles.breadcrumbs}>
                <Link href="/">Home</Link>
                <span>/</span>
                <Link href="/">Classifieds</Link>
                {path?.category && (
                    <>
                        <span>/</span>
                        <Link href={`/listings?q=${encodeURIComponent(path.category.label)}`}>{path.category.label}</Link>
                    </>
                )}
                {path?.subCategory && (
                    <>
                        <span>/</span>
                        <Link href={`/listings?q=${encodeURIComponent(path.subCategory.label)}`}>{path.subCategory.label}</Link>
                    </>
                )}
                {path?.subItem && (
                    <>
                        <span>/</span>
                        <span className={styles.current}>{path.subItem}</span>
                    </>
                )}
                {!path?.subItem && path?.category && (
                    <>
                        <span>/</span>
                        <span className={styles.current}>{path.subCategory?.label || path.category.label}</span>
                    </>
                )}
                {query && !path && (
                    <>
                        <span>/</span>
                        <span className={styles.current}>Search: {query}</span>
                    </>
                )}
            </nav>

            <div className={styles.layout}>
                <div className={styles.sidebar}>
                    <FilterSidebar currentQuery={query} />
                </div>

                <div className={styles.mainContent}>
                    <ListingSearch />

                    <div className={styles.infoBar}>
                        <div className={styles.resultsCount}>
                            Showing <strong>{filteredListings.length > 0 ? '1' : '0'}-{filteredListings.length}</strong> of <strong>{filteredListings.length}</strong> results
                            {query && <span> for "{query}"</span>}
                        </div>
                        <div className={styles.controls}>
                            <div className={styles.sort}>
                                <span>Sort by:</span>
                                <select>
                                    <option>Newest First</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                </select>
                            </div>
                            <div className={styles.viewToggle}>
                                <button className={`${styles.viewBtn} ${styles.active}`}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                                </button>
                                <button className={styles.viewBtn}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className={styles.grid}>
                        {filteredListings.map((item) => (
                            <ListingCardV2 key={item.id} {...item} />
                        ))}
                        {filteredListings.length === 0 && (
                            <div className={styles.noResults}>
                                <h3>No listings found</h3>
                                <p>Try adjusting your search or filters.</p>
                                <Link href="/" className="btn-primary" style={{ marginTop: '20px', display: 'inline-block' }}>
                                    Back to Home
                                </Link>
                            </div>
                        )}
                    </div>

                    <Pagination />
                </div>
            </div>
        </main>
    );
}

export default function ListingsPage() {
    return (
        <Suspense fallback={
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="loader">Loading results...</div>
            </div>
        }>
            <ListingsContent />
        </Suspense>
    );
}
