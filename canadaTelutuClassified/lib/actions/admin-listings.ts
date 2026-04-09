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
        revalidatePath("/admin/listings");
        return { success: true, newStatus };
    } catch (err) {
        console.error("Unexpected error:", err);
        return { success: false, error: "An unexpected error occurred." };
    }
}

export async function adminCreateListing(userId: string, listingData: any) {
    const supabase = createAdminClient();

    try {
        const { data, error } = await supabase
            .from("listings")
            .insert({
                ...listingData,
                user_id: userId,
                status: listingData.status || "active",
                boost_plan: listingData.boost_plan || null,
                created_at: new Date().toISOString(),
            })
            .select()
            .single();

        if (error) {
            console.error("Error creating listing by admin:", error);
            return { success: false, error: error.message };
        }

        revalidatePath("/admin/users/[id]/listings");
        return { success: true, data };
    } catch (err) {
        console.error("Unexpected error:", err);
        return { success: false, error: "An unexpected error occurred." };
    }
}

export async function adminUpgradeListingPlan(listingId: string, planId: string) {
    const supabase = createAdminClient();

    try {
        // 1. Fetch plan details
        const { data: plan, error: planError } = await supabase
            .from("premium_plans")
            .select("*")
            .eq("id", planId)
            .single();

        if (planError || !plan) {
            console.error("Error fetching plan details:", planError);
            return { success: false, error: "Plan not found." };
        }

        // 2. Calculate expiration
        const expiresAt = new Date();
        if (plan.duration_days === -1) {
            expiresAt.setFullYear(9999, 11, 31);
        } else {
            expiresAt.setDate(expiresAt.getDate() + (plan.duration_days || 7));
        }

        // 3. Update listing
        const { data: updatedListing, error: updateError } = await supabase
            .from("listings")
            .update({
                boost_plan: planId,
                boost_expires_at: expiresAt.toISOString(),
            })
            .eq("id", listingId)
            .select("*, profiles(email, full_name)")
            .single();

        if (updateError) {
            console.error("Error upgrading listing plan:", updateError);
            return { success: false, error: updateError.message };
        }

        // 4. Send Email Notification
        const profile = (updatedListing as any).profiles;
        if (profile?.email) {
            try {
                // Determine base URL for email function call
                const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
                if (baseUrl) {
                    await supabase.functions.invoke('send-email', {
                        body: {
                            event: 'listing_boosted',
                            payload: {
                                to: profile.email,
                                title: updatedListing.title,
                                plan_label: plan.label,
                                id: updatedListing.id
                            }
                        }
                    });
                }
            } catch (emailErr) {
                console.error("Error triggering boost email:", emailErr);
                // Don't fail the whole action if email fails
            }
        }

        revalidatePath("/admin/users/[id]/listings");
        return { success: true };
    } catch (err) {
        console.error("Unexpected error:", err);
        return { success: false, error: "An unexpected error occurred." };
    }
}

export async function adminDeleteListing(listingId: string) {
    const supabase = createAdminClient();

    try {
        const { error } = await supabase
            .from("listings")
            .delete()
            .eq("id", listingId);

        if (error) {
            console.error("Error deleting listing by admin:", error);
            return { success: false, error: error.message };
        }

        revalidatePath("/admin/users/[id]/listings");
        return { success: true };
    } catch (err) {
        console.error("Unexpected error:", err);
        return { success: false, error: "An unexpected error occurred." };
    }
}
