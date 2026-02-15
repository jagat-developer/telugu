import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import AdminSidebar from "@/components/admin/AdminSidebar";
import styles from "./admin.module.css";
import { getProfile, checkIsAdmin } from "@/lib/db/profile";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    console.log("Admin Layout Debug:");
    console.log("User exists:", !!user);
    console.log("User ID:", user?.id);

    if (!user) {
        console.log("Redirecting to /login because no user");
        redirect("/login");
    }

    const isAdmin = await checkIsAdmin(user.id, supabase);
    console.log("Is Admin:", isAdmin);

    if (!isAdmin) {
        console.log("Redirecting to / because not admin");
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
