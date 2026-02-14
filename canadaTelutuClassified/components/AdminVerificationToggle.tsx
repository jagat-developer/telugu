"use client";

import React from 'react';
import { useAppContext } from '@/context/AppContext';
import styles from './AdminVerificationToggle.module.css';

interface AdminVerificationToggleProps {
    userId?: string;
    isVerified?: boolean;
    userName?: string;
}

export default function AdminVerificationToggle({ userId, isVerified, userName }: AdminVerificationToggleProps) {
    const { isAdmin, toggleVerification } = useAppContext();

    if (!isAdmin || !userId) return null;

    const handleToggle = async () => {
        if (confirm(`Are you sure you want to ${isVerified ? 'DISABLE' : 'ENABLE'} verification for ${userName || 'this user'}?`)) {
            await toggleVerification(userId, !!isVerified);
        }
    };

    return (
        <button
            className={`${styles.toggleBtn} ${isVerified ? styles.disable : styles.enable}`}
            onClick={handleToggle}
            title={isVerified ? "Remove Verification" : "Verify User"}
        >
            {isVerified ? "🚫 Revoke Verification" : "✅ Verify User"}
        </button>
    );
}
