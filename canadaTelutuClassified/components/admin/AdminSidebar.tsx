"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    MdDashboard,
    MdList,
    MdPeople,
    MdFlag,
    MdLogout,
    MdCategory,
    MdLocalOffer,
    MdSettings,
    MdPayments,
    MdMap
} from "react-icons/md";
import styles from "./AdminSidebar.module.css";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    const navItems = [
        { label: "Dashboard", href: "/admin", icon: MdDashboard },
        { label: "Listings", href: "/admin/listings", icon: MdList },
        { label: "Categories", href: "/admin/categories", icon: MdCategory },
        { label: "Users", href: "/admin/users", icon: MdPeople },
        { label: "Plans", href: "/admin/plans", icon: MdLocalOffer },
        { label: "Locations", href: "/admin/locations", icon: MdMap }, // Using MdMap or similar
        { label: "Payments", href: "/admin/payments", icon: MdPayments },
        { label: "Settings", href: "/admin/settings", icon: MdSettings },
    ];

    return (
        <aside className={styles.sidebar}>
            <div className={styles.header}>
                <div className={styles.logo}>Admin Panel</div>
            </div>

            <nav className={styles.nav}>
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`${styles.link} ${isActive ? styles.linkActive : ""}`}
                        >
                            <item.icon className={styles.icon} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}

                <button onClick={handleLogout} className={styles.link} style={{ marginTop: 'auto' }}>
                    <MdLogout className={styles.icon} />
                    <span>Logout</span>
                </button>
            </nav>

            <div className={styles.footer}>
                &copy; {new Date().getFullYear()} Canada Telugu
            </div>
        </aside>
    );
}
