"use client";

import React, { Suspense } from "react";
import ListingSearch from "@/components/ListingSearch";
import FilterSidebar from "@/components/FilterSidebar";
import ListingCardV2 from "@/components/ListingCardV2";
import Pagination from "@/components/Pagination";
import styles from "../category.module.css";
import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { useSearchParams } from "next/navigation";
import { findCategoryPath } from "@/lib/categoriesData";

// this is REAL Estate page
function RealEstateContent() {
    const { listings } = useAppContext();
    const [currentPage, setCurrentPage] = React.useState(1);
    const itemsPerPage = 12;
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";

    const path = findCategoryPath(query);

    const filteredListings = listings.filter(l =>
        l.title.toLowerCase().includes(query.toLowerCase()) ||
        (l.description?.toLowerCase().includes(query.toLowerCase()) ?? false) ||
        l.category.toLowerCase().includes(query.toLowerCase())
    );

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
                <Link href="/classifieds">Classifieds</Link>
                {path?.category && (
                    <>
                        <span>/</span>
                        <Link href={`/real-estate?q=${path.category.label}`}>{path.category.label}</Link>
                    </>
                )}
                {path?.subCategory && (
                    <>
                        <span>/</span>
                        <Link href={`/real-estate?q=${path.subCategory.label}`}>{path.subCategory.label}</Link>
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
            </nav>

            <div className={styles.layout}>
                <div className={styles.sidebar}>
                    <FilterSidebar currentQuery={query} />
                </div>

                <div className={styles.mainContent}>
                    <ListingSearch />

                    <div className={styles.infoBar}>
                        <div className={styles.resultsCount}>
                            Showing <strong>1-{filteredListings.length}</strong> of <strong>{filteredListings.length}</strong> results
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
                        {displayListings.map((item) => (
                            <ListingCardV2 key={item.id} {...item} />
                        ))}
                        {filteredListings.length === 0 && (
                            <div className={styles.noResults}>
                                <h3>No listings found</h3>
                                <p>Try adjusting your search or filters.</p>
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

export default function RealEstatePage() {
    return (
        <Suspense fallback={
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="loader">Loading results...</div>
            </div>
        }>
            <RealEstateContent />
        </Suspense>
    );
}
