"use client";

import { useState, useRef, useEffect } from "react";
import { FaEllipsisVertical, FaUser, FaLayerGroup, FaMoneyBillTransfer, FaHeart, FaMessage, FaTrash } from "react-icons/fa6";
import styles from "./UserActions.module.css";
import Link from "next/link";

export default function UserActions({ userId }: { userId: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className={styles.container} ref={dropdownRef}>
            <button
                className={`${styles.triggerBtn} ${isOpen ? styles.active : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="User actions"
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
                    <button className={`${styles.item} ${styles.danger}`} onClick={() => alert("Delete user implementation coming soon")}>
                        <FaTrash className={styles.icon} />
                        Delete User
                    </button>
                </div>
            )}
        </div>
    );
}
