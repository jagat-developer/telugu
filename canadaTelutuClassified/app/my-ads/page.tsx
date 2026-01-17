"use client";

import { useAppContext } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import styles from "./MyAds.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function MyAdsPage() {
    const { user, listings } = useAppContext();
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            router.push("/login");
        }
    }, [user, router]);

    if (!user) return null;

    // Filter listings belonging to the current user
    // For this prototype, we'll match by name OR if it's a mock listing that we want to show as 'theirs'
    const myListings = listings.filter(l => l.seller?.name === user.name);

    return (
        <div className={styles.wrapper}>
            <Navbar />
            <main className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>My Ads</h1>
                        <p>Manage and track your active listings</p>
                    </div>
                    <Link href="/post-ad" className={styles.postBtn}>+ Post New Ad</Link>
                </div>

                {myListings.length > 0 ? (
                    <div className={styles.grid}>
                        {myListings.map(listing => (
                            <div key={listing.id} className={styles.cardWrapper}>
                                <ListingCard {...listing} />
                                <div className={styles.actions}>
                                    <button className={styles.editBtn}>Edit</button>
                                    <button className={styles.deleteBtn}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className={styles.empty}>
                        <div className={styles.emptyIcon}>📦</div>
                        <h2>No active ads yet</h2>
                        <p>You haven't posted any listings yet. Click the button below to get started.</p>
                        <Link href="/post-ad" className={styles.emptyBtn}>Post Your First Ad</Link>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}
