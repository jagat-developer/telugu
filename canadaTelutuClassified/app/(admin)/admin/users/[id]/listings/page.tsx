import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { FaEye, FaLayerGroup, FaPlus } from "react-icons/fa6";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui-custom/Card";
import BlockListingButton from "./BlockListingButton";
import { Badge } from "@/components/ui-custom/Badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui-custom/Table";
import { EmptyState } from "@/components/ui-custom/EmptyState";
import styles from "./page.module.css"; // We'll create this for mobile responsiveness

export default async function UserListingsPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const { id } = params;
    const supabase = createAdminClient();

    const { data: listings, error } = await supabase
        .from("listings")
        .select("*")
        .eq("user_id", id)
        .order("created_at", { ascending: false });

    if (error) {
        return (
            <Card className="border-red-200">
                <CardContent className="pt-6 text-red-600">
                    Error loading listings: {error.message}
                </CardContent>
            </Card>
        );
    }

    if (!listings || listings.length === 0) {
        return (
            <EmptyState
                icon={FaLayerGroup}
                title="No listings found"
                description="This user hasn't posted any listings yet."
                action={
                    <button className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover transition-colors flex items-center gap-2">
                        <FaPlus /> Create Listing (Simulated)
                    </button>
                }
            />
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>User Listings</CardTitle>
                <CardDescription>Manage listings created by this user.</CardDescription>
            </CardHeader>
            <CardContent className="p-0"> {/* We can keep inline style or move to CSS if p-0 fails, but CardContent handles className concat */}

                {/* Desktop Table View */}
                <div className={styles.desktopOnly}>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Listing</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Block/Unblock</TableHead>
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
                                                        <img
                                                            src={listing.images[0]}
                                                            alt=""
                                                            className={styles.thumbnail}
                                                        />
                                                    ) : (
                                                        <FaLayerGroup />
                                                    )}
                                                </div>
                                                <div className={styles.listingInfo}>
                                                    <div className={styles.listingTitle} title={listing.title}>
                                                        {listing.title}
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
                                            <BlockListingButton
                                                listingId={listing.id}
                                                currentStatus={listing.status || 'active'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <span className={styles.date}>
                                                {listing.created_at ? new Date(listing.created_at).toLocaleDateString() : 'Unknown'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={`/admin/listings/${listing.id}`} target="_blank" className={styles.actionBtn} title="View Listing Details">
                                                <FaEye />
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>

                {/* Mobile Card View */}
                <div className={styles.mobileOnly}>
                    <div className={styles.mobileCardList}>
                        {listings.map((listing) => (
                            <div key={listing.id} className={styles.mobileCard}>
                                <div className={styles.mobileThumbnailWrapper}>
                                    {listing.images && listing.images[0] ? (
                                        <img
                                            src={listing.images[0]}
                                            alt=""
                                            className={styles.thumbnail}
                                        />
                                    ) : (
                                        <FaLayerGroup size={24} />
                                    )}
                                </div>
                                <div className={styles.mobileContent}>
                                    <div className={styles.mobileHeader}>
                                        <h4 className={styles.mobileTitle}>{listing.title}</h4>
                                        <Badge variant={listing.status === 'active' ? 'active' : 'secondary'}>
                                            {listing.status}
                                        </Badge>
                                    </div>
                                    <div className={styles.mobilePrice}>
                                        {listing.price_type === 'contact' ? 'Contact' :
                                            listing.price ? `$${listing.price.toLocaleString()}` : "Free"}
                                    </div>
                                    <div className={styles.mobileDate}>
                                        {listing.created_at ? new Date(listing.created_at).toLocaleDateString() : 'Unknown'}
                                    </div>
                                    <Link href={`/admin/listings/${listing.id}`} className={styles.mobileActionLink}>
                                        View
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </CardContent>
        </Card>
    );
}
