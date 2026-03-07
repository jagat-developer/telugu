import { createClient } from "@/lib/supabase/client";

/**
 * Gets the number of active, inactive, or closed listings for a user in a specific category or subcategory
 */
export async function getUserListingCount(userId: string, options: { categoryId?: string, subCategoryId?: number }) {
    const supabase = createClient();
    let query = supabase
        .from('listings')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .in('status', ['active', 'inactive', 'closed']);

    if (options.categoryId) {
        query = query.eq('category_id', options.categoryId);
    }
    if (options.subCategoryId) {
        query = query.eq('sub_category_id', options.subCategoryId);
    }

    const { count, error } = await query;
    if (error) {
        console.error("Error getting user listing count:", error);
        return 0;
    }
    return count || 0;
}
