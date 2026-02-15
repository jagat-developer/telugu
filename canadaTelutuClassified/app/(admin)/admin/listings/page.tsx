import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import styles from "./listings.module.css";
import { revalidatePath } from "next/cache";

export default async function AdminListingsPage() {
    const supabase = createServerComponentClient({ cookies });

    const { data: listings, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error fetching listings:", error);
        return <div>Error loading listings</div>;
    }

    async function deleteListing(formData: FormData) {
        "use server";
        const id = formData.get("id") as string;
        const cookieStore = cookies();
        const supabase = createServerComponentClient({ cookies: () => cookieStore });

        await supabase.from("listings").delete().eq("id", id);
        revalidatePath("/admin/listings");
    }

    async function toggleStatus(formData: FormData) {
        "use server";
        const id = formData.get("id") as string;
        const currentStatus = formData.get("status") as string;
        const newStatus = currentStatus === "active" ? "expired" : "active";

        const cookieStore = cookies();
        const supabase = createServerComponentClient({ cookies: () => cookieStore });

        await supabase.from("listings").update({ status: newStatus }).eq("id", id);
        revalidatePath("/admin/listings");
    }

    return (
        <div>
            <div className={styles.header}>
                <h1 className={styles.title}>Listings Management</h1>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr className={styles.tr}>
                            <th className={styles.th}>Title</th>
                            <th className={styles.th}>Category</th>
                            <th className={styles.th}>Price</th>
                            <th className={styles.th}>Status</th>
                            <th className={styles.th}>Date</th>
                            <th className={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {listings?.map((listing) => (
                            <tr key={listing.id} className={styles.tr}>
                                <td className={styles.td}>
                                    <div className="font-medium">{listing.title}</div>
                                    <div className="text-xs text-gray-400">{listing.city}</div>
                                </td>
                                <td className={styles.td}>{listing.sub_category_label || listing.category_id}</td>
                                <td className={styles.td}>${listing.price}</td>
                                <td className={styles.td}>
                                    <span
                                        className={`${styles.badge} ${listing.status === "active"
                                                ? styles.badgeActive
                                                : listing.status === "sold"
                                                    ? styles.badgeSold
                                                    : styles.badgeExpired
                                            }`}
                                    >
                                        {listing.status}
                                    </span>
                                </td>
                                <td className={styles.td}>
                                    {new Date(listing.created_at).toLocaleDateString()}
                                </td>
                                <td className={styles.td}>
                                    <div className={styles.actions}>
                                        <form action={toggleStatus}>
                                            <input type="hidden" name="id" value={listing.id} />
                                            <input type="hidden" name="status" value={listing.status} />
                                            <button type="submit" className={styles.btnApprove}>
                                                {listing.status === 'active' ? 'Deactivate' : 'Activate'}
                                            </button>
                                        </form>
                                        <form action={deleteListing}>
                                            <input type="hidden" name="id" value={listing.id} />
                                            <button type="submit" className={styles.btnDelete}>
                                                Delete
                                            </button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
