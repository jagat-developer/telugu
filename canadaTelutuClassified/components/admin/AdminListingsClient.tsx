"use client";

import { useState, useMemo } from "react";
import ListingsFilter from "@/components/admin/ListingsFilter";
import ToggleBlockButton from "@/components/admin/ToggleBlockButton";
import Link from "next/link";
import { FaMapMarkerAlt, FaEye } from "react-icons/fa";
import styles from "@/app/(admin)/admin/listings/listings.module.css"; // Reuse existing styles

interface Listing {
    id: string;
    title: string;
    city: string | null;
    price: number | null;
    status: string | null;
    created_at: string | null;
    category_id: string | null;
    sub_category_label: string | null;
    price_type: string | null;
    [key: string]: any;
}

interface Category {
    id: string;
    label: string;
}

interface Props {
    initialListings: Listing[];
    categories: Category[];
}

export default function AdminListingsClient({ initialListings, categories }: Props) {
    const [filter, setFilter] = useState({
        q: "",
        category: "",
        status: "",
        price_type: ""
    });

    const filteredListings = useMemo(() => {
        return initialListings.filter(listing => {
            // Search Filter
            if (filter.q) {
                const term = filter.q.toLowerCase();
                const titleMatch = listing.title.toLowerCase().includes(term);
                // Can extend to search other fields if needed
                if (!titleMatch) return false;
            }

            // Category Filter
            if (filter.category && listing.category_id !== filter.category) {
                return false;
            }

            // Status Filter
            if (filter.status && listing.status !== filter.status) {
                return false;
            }

            // Price Type Filter
            if (filter.price_type) {
                if (filter.price_type === 'free') {
                    if (listing.price_type !== 'free' && listing.price !== 0) return false;
                } else if (listing.price_type !== filter.price_type) {
                    return false;
                }
            }

            return true;
        });
    }, [initialListings, filter]);

    const handleClientFilterChange = (key: string, value: string) => {
        setFilter(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div>
            <div className={styles.header}>
                <h1 className={styles.title}>Listings Management</h1>
                <div className="text-sm text-gray-500">
                    Showing {filteredListings.length} of {initialListings.length} loaded listings
                </div>
            </div>

            <ListingsFilter
                categories={categories}
                onFilterChange={handleClientFilterChange}
            />

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr className={styles.tr}>
                            <th className={styles.th}>Title</th>
                            <th className={styles.th}>Category</th>
                            <th className={styles.th}>Price</th>
                            <th className={styles.th}>Status</th>
                            <th className={styles.th}>Date</th>
                            <th className={styles.th}>Status Control</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredListings.map((listing) => (
                            <tr key={listing.id} className={styles.tr}>
                                <td className={styles.td}>
                                    <div className="font-medium mb-2">{listing.title}</div>
                                    <div className="text-xs text-gray-400 flex items-center gap-1">
                                        {listing.city && <FaMapMarkerAlt className="w-3 h-3" />} {listing.city}
                                    </div>
                                </td>
                                <td className={styles.td}>{listing.sub_category_label || listing.category_id}</td>
                                <td className={styles.td}>${listing.price}</td>
                                <td className={styles.td}>
                                    <span
                                        className={`${styles.badge} ${listing.status === "active"
                                            ? styles.badgeActive
                                            : listing.status === "blocked"
                                                ? styles.badgeBlocked
                                                : listing.status === "sold"
                                                    ? styles.badgeSold
                                                    : styles.badgeExpired
                                            }`}
                                    >
                                        {listing.status}
                                    </span>
                                </td>
                                <td className={styles.td}>
                                    {listing.created_at ? new Date(listing.created_at).toLocaleDateString() : 'Unknown'}
                                </td>
                                <td className={styles.td}>
                                    <div className={styles.actions}>
                                        <ToggleBlockButton
                                            listingId={listing.id}
                                            initialStatus={listing.status || 'active'}
                                        />
                                        <Link
                                            href={`/admin/listings/${listing.id}`}
                                            className="text-gray-500 hover:text-blue-600 transition-colors p-2"
                                            title="View Details"
                                        >
                                            <FaEye />
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredListings.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center p-4 text-gray-500">
                                    No listings match your filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
