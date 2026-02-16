"use client";

import { useState, useRef, useEffect } from "react";
import { FaEllipsisVertical, FaUser, FaLayerGroup, FaMoneyBillTransfer, FaHeart, FaMessage, FaBan, FaCheck, FaTrash } from "react-icons/fa6";
import styles from "./UserActions.module.css";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function UserActions({ userId, isBlocked, userName }: { userId: string, isBlocked: boolean, userName: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleBlockStatus = async () => {
        if (!confirm(`Are you sure you want to ${isBlocked ? 'unblock' : 'block'} ${userName}?`)) return;

        setIsLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ is_blocked: !isBlocked })
                .eq('id', userId);

            if (error) throw error;

            router.refresh();
            setIsOpen(false);
        } catch (error) {
            console.error("Error toggling block status:", error);
            alert("Failed to update user status");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.container} ref={dropdownRef}>
            <button
                className={`${styles.triggerBtn} ${isOpen ? styles.active : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="User actions"
                disabled={isLoading}
            >
                <FaEllipsisVertical />
            </button>

            {isOpen && (
                <div className={styles.dropdown}>
                    <Link href={`/admin/users/${userId}`} className={styles.item} onClick={() => setIsOpen(false)}>
                        <FaUser className={styles.icon} />
                        Profile
                    </Link>
                    <Link href={`/admin/users/${userId}/listings`} className={styles.item} onClick={() => setIsOpen(false)}>
                        <FaLayerGroup className={styles.icon} />
                        Listings
                    </Link>
                    <Link href={`/admin/users/${userId}/transactions`} className={styles.item} onClick={() => setIsOpen(false)}>
                        <FaMoneyBillTransfer className={styles.icon} />
                        Transactions
                    </Link>
                    <Link href={`/admin/users/${userId}/favorites`} className={styles.item} onClick={() => setIsOpen(false)}>
                        <FaHeart className={styles.icon} />
                        Favorites
                    </Link>
                    <Link href={`/admin/users/${userId}/messages`} className={styles.item} onClick={() => setIsOpen(false)}>
                        <FaMessage className={styles.icon} />
                        Messages
                    </Link>
                    <div className={styles.separator} />
                    <button
                        className={`${styles.item} ${isBlocked ? styles.success : styles.danger}`}
                        onClick={toggleBlockStatus}
                        disabled={isLoading}
                    >
                        {isBlocked ? (
                            <>
                                <FaCheck className={styles.icon} />
                                Unblock User
                            </>
                        ) : (
                            <>
                                <FaBan className={styles.icon} />
                                Block User
                            </>
                        )}
                    </button>
                    {/* <button className={`${styles.item} ${styles.danger}`} onClick={() => alert("Delete user implementation coming soon")}>
                        <FaTrash className={styles.icon} />
                        Delete User
                    </button> */}
                </div>
            )}
        </div>
    );
}
