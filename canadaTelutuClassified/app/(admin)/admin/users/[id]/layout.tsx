import React from "react";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa6";
import { createAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import styles from "./layout.module.css";
import UserTabs from "./UserTabs"; // Client component for active tabs

export default async function UserDetailsLayout(props: {
    children: React.ReactNode;
    params: Promise<{ id: string }>;
}) {
    const params = await props.params;
    const { id } = params;
    const { children } = props;
    const supabase = createAdminClient();

    // 1. Try to fetch profile
    let { data: user, error } = await supabase
        .from("profiles")
        .select("full_name, email, avatar_url")
        .eq("id", id)
        .single();

    // 2. If profile missing, try fetching from auth.users (fallback)
    if (error || !user) {
        console.warn(`Profile not found for ID ${id}, attempting to fetch auth user...`);
        const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(id);

        if (authError || !authUser.user) {
            console.error(`User found neither in profiles nor auth for ID ${id}`);
            notFound();
        }

        // Construct a fallback user object
        user = {
            full_name: authUser.user.user_metadata?.full_name || "Unknown User",
            email: authUser.user.email,
            avatar_url: null,
        } as any;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Link href="/admin/users" className={styles.backLink}>
                    <FaArrowLeft /> Back to Users
                </Link>
                <div className={styles.userHeader}>
                    <div className={styles.avatarWrapper}>
                        {user.avatar_url ? (
                            <img src={user.avatar_url} alt={user.full_name || "User"} className={styles.avatar} />
                        ) : (
                            <div className={styles.avatarPlaceholder}>
                                {(user.full_name?.[0] || user.email?.[0] || "?").toUpperCase()}
                            </div>
                        )}
                    </div>
                    <div>
                        <h1 className={styles.userName}>{user.full_name || "Unknown Name"}</h1>
                        <p className={styles.userEmail}>{user.email}</p>
                    </div>
                </div>
            </div>

            <UserTabs userId={id} />

            <div className={styles.content}>
                {children}
            </div>
        </div>
    );
}
