'use client';

import { useEffect, useState } from 'react';
import { getSiteStats, SiteStats } from '@/app/(admin)/admin/stats/actions';
import styles from './StatsCards.module.css';
import { FaUsers, FaListAlt, FaExchangeAlt, FaDollarSign, FaCheckCircle, FaTimesCircle, FaClock, FaUserPlus, FaShoppingCart } from 'react-icons/fa';

export default function StatsCards() {
    const [stats, setStats] = useState<SiteStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const data = await getSiteStats();
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch stats", error);
            } finally {
                setLoading(false);
            }
        }
        fetchStats();
    }, []);

    if (loading) {
        return <div className={styles.grid}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
                <div key={i} className={styles.card} style={{ height: '120px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite', backgroundColor: '#f3f4f6' }}></div>
            ))}
        </div>;
    }

    if (!stats) return null;

    const cards = [
        {
            title: "Total Paid Users",
            value: stats.total_paid_users.toLocaleString(),
            icon: FaUserPlus,
            iconClass: styles.paidUsersIcon
        },
        {
            title: "Total Sold Ads",
            value: stats.total_sold_ads.toLocaleString(),
            icon: FaShoppingCart,
            iconClass: styles.soldAdsIcon
        },
        {
            title: "Active Ads",
            value: stats.total_active_ads.toLocaleString(),
            icon: FaCheckCircle,
            iconClass: styles.activeAdsIcon
        },
        {
            title: "Pending Payment Ads",
            value: stats.total_pending_ads.toLocaleString(),
            icon: FaClock,
            iconClass: styles.pendingAdsIcon
        },
        {
            title: "Inactive Ads",
            value: stats.total_inactive_ads.toLocaleString(),
            icon: FaTimesCircle,
            iconClass: styles.inactiveAdsIcon
        },
        {
            title: "Total Listings",
            value: stats.total_listings.toLocaleString(),
            icon: FaListAlt,
            iconClass: styles.listingsIcon
        },
        {
            title: "Total Users",
            value: stats.total_users.toLocaleString(),
            icon: FaUsers,
            iconClass: styles.usersIcon
        },
        {
            title: "Total Transactions",
            value: stats.total_transactions.toLocaleString(),
            icon: FaExchangeAlt,
            iconClass: styles.transactionsIcon
        },
        {
            title: "Total Revenue",
            value: `$ ${stats.total_revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            icon: FaDollarSign,
            iconClass: styles.revenueIcon
        }
    ];

    return (
        <div className={styles.grid}>
            {cards.map((card, index) => (
                <div key={index} className={styles.card}>
                    <div className={styles.header}>
                        <div className={styles.title}>{card.title}</div>
                        <div className={`${styles.iconWrapper} ${card.iconClass}`}>
                            <card.icon size={20} />
                        </div>
                    </div>
                    <div className={styles.value}>{card.value}</div>
                </div>
            ))}
        </div>
    );
}
