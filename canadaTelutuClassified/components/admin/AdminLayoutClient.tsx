"use client";

import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import styles from "@/app/(admin)/admin.module.css";
import { MdMenu } from "react-icons/md";

export default function AdminLayoutClient({
    children,
    isAdmin,
    permissions
}: {
    children: React.ReactNode;
    isAdmin: boolean;
    permissions: string[];
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    return (
        <div className={styles.container}>
            <AdminSidebar isAdmin={isAdmin} permissions={permissions} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
            <main className={`${styles.main} ${!isSidebarOpen ? styles.mainCollapsed : ''}`}>
                <div className={styles.topBar}>
                    <button 
                        className={styles.toggleButton} 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        aria-label="Toggle Sidebar"
                    >
                        <MdMenu size={24} />
                    </button>
                    {/* Add any other top bar items here later if needed */}
                </div>
                <div className={styles.content}>
                    {children}
                </div>
            </main>
        </div>
    );
}
