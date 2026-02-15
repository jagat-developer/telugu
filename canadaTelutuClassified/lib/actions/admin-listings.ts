"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function toggleListingBlockStatus(listingId: string, currentStatus: string) {
    const supabase = createAdminClient();
    const newStatus = currentStatus === "blocked" ? "active" : "blocked";

    try {
        const { error } = await supabase
            .from("listings")
            .update({ status: newStatus })
            .eq("id", listingId);

        if (error) {
            console.error("Error updating listing status:", error);
            return { success: false, error: error.message };
        }

        revalidatePath("/admin/users/[id]/listings");
        return { success: true, newStatus };
    } catch (err) {
        console.error("Unexpected error:", err);
        return { success: false, error: "An unexpected error occurred." };
    }
}
