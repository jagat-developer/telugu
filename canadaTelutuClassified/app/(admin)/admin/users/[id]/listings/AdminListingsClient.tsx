"use client";

import { useState } from "react";
import { FaPlus, FaRocket, FaEye } from "react-icons/fa6";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui-custom/Table";
import { Badge } from "@/components/ui-custom/Badge";
import Link from "next/link";
import BlockListingButton from "./BlockListingButton";
import AddListingModal from "./AddListingModal";
import UpgradePlanModal from "./UpgradePlanModal";
import styles from "./page.module.css";

interface AdminListingsClientProps {
    listings: any[];
    userId: string;
    categories: any[];
    premiumPlans: any[];
}

export default function AdminListingsClient({ listings, userId, categories, premiumPlans }: AdminListingsClientProps) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [upgradeModal, setUpgradeModal] = useState<{ isOpen: boolean; listingId: string; listingTitle: string }>({
        isOpen: false,
        listingId: "",
        listingTitle: ""
    });

    return (
        <>
            <div className={styles.headerActions}>
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className={styles.addBtn}
                >
                    <FaPlus /> Add New Listing
                </button>
            </div>

            <div className={styles.desktopOnly}>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Listing</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Actions</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead className="text-right">View</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {listings.map((listing) => {
                            const statusVariant =
                                listing.status === 'active' ? 'active' :
                                    listing.status === 'sold' ? 'secondary' :
                                        listing.status === 'blocked' ? 'destructive' :
                                            'pending';

                            return (
                                <TableRow key={listing.id}>
                                    <TableCell>
                                        <div className={styles.listingCell}>
                                            <div className={styles.thumbnailWrapper}>
                                                {listing.images && listing.images[0] ? (
                                                    <img src={listing.images[0]} alt="" className={styles.thumbnail} />
                                                ) : (
                                                    <div className={styles.noThumbnail}>N/A</div>
                                                )}
                                            </div>
                                            <div className={styles.listingInfo}>
                                                <div className={styles.listingTitle} title={listing.title}>
                                                    {listing.title}
                                                    {listing.boost_plan && (
                                                        <span className={styles.boostBadge} title={`Boosted: ${listing.boost_plan}`}>
                                                            <FaRocket />
                                                        </span>
                                                    )}
                                                </div>
                                                <div className={styles.listingId}>ID: {listing.id.slice(0, 8)}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={styles.price}>
                                            {listing.price_type === 'contact' ? 'Contact' :
                                                listing.price_type === 'free' ? 'Free' :
                                                    listing.price ? `$${listing.price.toLocaleString()}` : "N/A"}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={statusVariant}>{listing.status}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className={styles.category}>
                                            {listing.sub_category_label || listing.category_id || "Uncategorized"}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className={styles.rowActions}>
                                            <BlockListingButton
                                                listingId={listing.id}
                                                currentStatus={listing.status || 'active'}
                                            />
                                            <button 
                                                className={styles.upgradeBtn}
                                                onClick={() => setUpgradeModal({
                                                    isOpen: true,
                                                    listingId: listing.id,
                                                    listingTitle: listing.title
                                                })}
                                                title="Upgrade Plan"
                                            >
                                                <FaRocket /> Upgrade
                                            </button>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={styles.date}>
                                            {listing.created_at ? new Date(listing.created_at).toLocaleDateString() : 'Unknown'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/admin/listings/${listing.id}`} target="_blank" className={styles.actionBtn}>
                                            <FaEye />
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Cards (Simplified for space) */}
            <div className={styles.mobileOnly}>
                <div className={styles.mobileCardList}>
                    {listings.map((listing) => (
                        <div key={listing.id} className={styles.mobileCard}>
                            <div className={styles.mobileHeader}>
                                <h4 className={styles.mobileTitle}>{listing.title}</h4>
                                <Badge variant={listing.status === 'active' ? 'active' : 'secondary'}>
                                    {listing.status}
                                </Badge>
                            </div>
                            <div className={styles.mobileActions}>
                                <button 
                                    className={styles.mobileUpgradeBtn}
                                    onClick={() => setUpgradeModal({
                                        isOpen: true,
                                        listingId: listing.id,
                                        listingTitle: listing.title
                                    })}
                                >
                                    <FaRocket /> Upgrade
                                </button>
                                <Link href={`/admin/listings/${listing.id}`} className={styles.mobileActionLink}>
                                    View
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <AddListingModal 
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                userId={userId}
                categories={categories}
            />

            <UpgradePlanModal 
                isOpen={upgradeModal.isOpen}
                onClose={() => setUpgradeModal(prev => ({ ...prev, isOpen: false }))}
                listingId={upgradeModal.listingId}
                listingTitle={upgradeModal.listingTitle}
                plans={premiumPlans}
            />
        </>
    );
}
