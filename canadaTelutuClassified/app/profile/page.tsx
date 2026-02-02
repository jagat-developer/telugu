"use client";

import { useAppContext } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./Profile.module.css";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProfilePage() {
    const { user } = useAppContext();
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            router.push("/login");
        }
    }, [user, router]);

    if (!user) return null;

    return (
        <div className={styles.wrapper}>
            <Navbar />
            <main className={styles.container}>
                <div className={styles.profileHeader}>
                    <div className={styles.avatarLarge}>{(user.user_metadata?.full_name || user.email || "U")[0].toUpperCase()}</div>
                    <div className={styles.headerInfo}>
                        <h1>{user.user_metadata?.full_name || user.email || "User"}</h1>
                        <p>Member since Jan 2024</p>
                    </div>
                </div>

                <div className={styles.sections}>
                    <div className={styles.section}>
                        <h3>Account Details</h3>
                        <div className={styles.detail}>
                            <label>Full Name</label>
                            <span>{user.user_metadata?.full_name || "Not set"}</span>
                        </div>
                        <div className={styles.detail}>
                            <label>Email Address</label>
                            <span>{user.email}</span>
                        </div>
                        <div className={styles.detail}>
                            <label>Account Status</label>
                            <span className={styles.statusBadge}>Verified</span>
                        </div>
                    </div>

                    <div className={styles.section}>
                        <h3>Security</h3>
                        <p>Manage your account security and authentication.</p>
                        <button className={styles.secondaryBtn}>Change Password</button>
                    </div>

                    <div className={styles.section}>
                        <h3>Delete Account</h3>
                        <p>Permanently remove your account and all listings.</p>
                        <button className={styles.dangerBtn}>Delete My Account</button>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
