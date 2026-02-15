import { redirect } from "next/navigation";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import AdminSidebar from "@/components/admin/AdminSidebar";
import styles from "./admin.module.css";
import { getProfile } from "@/lib/db/profile";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = createServerComponentClient({ cookies });

    const {
        data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
        redirect("/login");
    }

    const profile = await getProfile(session.user.id);

    if (!profile || !profile.is_admin) {
        redirect("/");
    }

    return (
        <div className={styles.container}>
            <AdminSidebar />
            <main className={styles.main}>
                {children}
            </main>
        </div>
    );
}
