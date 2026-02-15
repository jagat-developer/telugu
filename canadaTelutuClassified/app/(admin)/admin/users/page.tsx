import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import UserSearch from "@/components/admin/UserSearch";
import UserActions from "@/components/admin/UserActions";
import { FaUser, FaEnvelope, FaPhone, FaCalendar, FaClock } from "react-icons/fa6";
import styles from "./page.module.css";

export default async function AdminUsersPage(props: {
    searchParams: Promise<{ q?: string; page?: string }>;
}) {
    const searchParams = await props.searchParams;
    const query = searchParams?.q || "";
    const currentPage = Number(searchParams?.page) || 1;
    const itemsPerPage = 20;

    const supabase = await createClient();

    const { data: users, error } = await supabase.rpc("search_users", {
        search_term: query,
        page_number: currentPage,
        items_per_page: itemsPerPage,
    });

    if (error) {
        console.error("Error fetching users:", error);
        return (
            <div className={styles.pageContainer}>
                <div style={{ padding: '20px', background: '#ffebee', color: '#c62828', borderRadius: '8px' }}>
                    <h3 style={{ fontWeight: 'bold' }}>Error loading users</h3>
                    <p>{error.message}</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.pageContainer}>
            <div className={styles.header}>
                <h1 className={styles.title}>User Management</h1>
                <p className={styles.subtitle}>Manage platform users, view details, and monitor activity.</p>
            </div>

            <div className={styles.card}>
                <div className={styles.toolbar}>
                    <UserSearch />
                </div>

                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Contact Info</th>
                                <th>Joined</th>
                                <th>Last Active</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users?.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className={styles.emptyState}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                            <FaUser style={{ fontSize: '2rem', color: '#ddd' }} />
                                            <p>No users found matching your search.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                users?.map((user: any) => (
                                    <tr key={user.id}>
                                        <td>
                                            <div className={styles.userInfo}>
                                                {user.avatar_url ? (
                                                    <img
                                                        src={user.avatar_url}
                                                        alt=""
                                                        className={styles.avatar}
                                                    />
                                                ) : (
                                                    <div className={styles.avatarPlaceholder}>
                                                        {(user.full_name?.[0] || user.email?.[0] || "?").toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <span className={styles.userName}>{user.full_name || "Unknown Name"}</span>
                                                    <span className={styles.userId}>ID: {user.id.slice(0, 8)}...</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.contactInfo}>
                                                <div className={styles.contactItem}>
                                                    <FaEnvelope size={12} />
                                                    <span>{user.email || "No email"}</span>
                                                </div>
                                                <div className={styles.contactItem}>
                                                    <FaPhone size={12} />
                                                    <span>{user.phone || "No phone"}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.contactItem}>
                                                <FaCalendar size={12} />
                                                <span>
                                                    {new Date(user.created_at).toLocaleDateString(undefined, {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.contactItem}>
                                                <FaClock size={12} />
                                                <span>
                                                    {user.last_sign_in_at
                                                        ? new Date(user.last_sign_in_at).toLocaleDateString(undefined, {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })
                                                        : "Never"}
                                                </span>
                                            </div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <UserActions userId={user.id} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className={styles.pagination}>
                    <span className={styles.pageInfo}>
                        Showing page <strong>{currentPage}</strong>
                    </span>
                    <div className={styles.navButtons}>
                        <Link
                            href={`/admin/users?page=${Math.max(1, currentPage - 1)}&q=${query}`}
                            className={styles.navBtn}
                            aria-disabled={currentPage <= 1}
                            style={currentPage <= 1 ? { opacity: 0.5, pointerEvents: 'none' } : {}}
                        >
                            Previous
                        </Link>
                        <Link
                            href={`/admin/users?page=${currentPage + 1}&q=${query}`}
                            className={styles.navBtn}
                        >
                            Next
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
