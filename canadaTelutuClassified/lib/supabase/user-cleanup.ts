import { createAdminClient } from "./admin";
import { revalidatePath } from "next/cache";

/**
 * Performs a comprehensive cleanup of all user-related data across the platform
 * and finally deletes the user from Auth and Profiles.
 * This must be called from a Server Context (Server Action or Route Handler).
 */
export async function performUserCleanup(userId: string) {
    const supabase = createAdminClient();

    console.log(`[Cleanup] Starting comprehensive cleanup for user: ${userId}`);

    try {
        // 1. Delete Team Members (if any)
        const { error: teamError } = await supabase.from('team_members').delete().eq('user_id', userId);
        if (teamError) console.warn(`[Cleanup] Team members deletion error for ${userId}:`, teamError.message);

        // 2. Delete Payments
        const { error: payError } = await supabase.from('payments').delete().eq('user_id', userId);
        if (payError) console.warn(`[Cleanup] Payments deletion error for ${userId}:`, payError.message);

        // 3. Handle Chat Cleanup
        const { data: rooms } = await supabase
            .from('chat_rooms')
            .select('id')
            .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);

        if (rooms && rooms.length > 0) {
            const roomIds = rooms.map(r => r.id);
            // Delete messages in those rooms
            await supabase.from('chat_messages').delete().in('room_id', roomIds);
            // Delete the rooms themselves
            await supabase.from('chat_rooms').delete().in('id', roomIds);
        }

        // 4. Delete Favorites
        await supabase.from('favorites').delete().eq('user_id', userId);

        // 5. Delete Listings
        await supabase.from('listings').delete().eq('user_id', userId);

        // 6. Delete Profile
        const { error: profileError } = await supabase.from('profiles').delete().eq('id', userId);
        if (profileError) console.warn(`[Cleanup] Profile deletion error for ${userId}:`, profileError.message);

        // 7. Finally Delete Auth User
        const { error: authError } = await supabase.auth.admin.deleteUser(userId);

        if (authError) {
            console.error(`[Cleanup] Critical error in auth.admin.deleteUser for ${userId}:`, authError);
            return { success: false, error: authError.message };
        }

        console.log(`[Cleanup] Successfully deleted user ${userId} and all related data.`);

        // Refresh relevant paths
        revalidatePath("/admin/users");
        revalidatePath("/");

        return { success: true };

    } catch (error: any) {
        console.error(`[Cleanup] Unexpected failure during cleanup for user ${userId}:`, error);
        return { success: false, error: error.message || "An unexpected error occurred during user deletion" };
    }
}
