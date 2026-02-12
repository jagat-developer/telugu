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
    const [currentPage, setCurrentPage] = React.useState(1);
    const itemsPerPage = 12;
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
        // ... previous filtering logic ...
        let results = listings;
        if (query) {
            const fuseResults = fuse.search(query);
            results = fuseResults.map(r => r.item);
        }
        return results.filter(l => {
            const matchesCategoryPath = path ? (
                (path.category && l.category_id === path.category.id) ||
                (path.subCategory && l.category.toLowerCase() === path.subCategory.label.toLowerCase()) ||
                (path.subItem && l.category.toLowerCase() === path.subItem.toLowerCase())
            ) : false;
            const matchesCategory = matchesCategoryPath || (!categoryParam ||
                l.category_id === categoryParam ||
                l.category.toLowerCase().includes(categoryParam.toLowerCase())
            );
            const matchesLocation = !locationParam ||
                l.location.toLowerCase().includes(locationParam.toLowerCase()) ||
                (l.province_code && l.province_code.toLowerCase() === locationParam.toLowerCase());
            return matchesCategory && matchesLocation;
        });
    }, [listings, query, categoryParam, locationParam, path, fuse]);

    const totalPages = Math.ceil(filteredListings.length / itemsPerPage);
    const displayListings = filteredListings.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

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

                    <div className={styles.infoBar}>
                        <div className={styles.resultsCount}>
                            Showing <strong>{displayListings.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : '0'}-{Math.min(currentPage * itemsPerPage, filteredListings.length)}</strong> of <strong>{filteredListings.length}</strong> results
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
                        </div>
                    </div>

                    <div className={styles.grid}>
                        {displayListings.map((item) => (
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

                    <Pagination
                        totalItems={filteredListings.length}
                        itemsPerPage={itemsPerPage}
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                    />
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
