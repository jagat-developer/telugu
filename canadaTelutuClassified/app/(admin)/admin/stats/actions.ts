'use server';

import { createClient } from "@/lib/supabase/server";

export interface SiteStats {
    total_users: number;
    total_listings: number;
    total_transactions: number;
    total_revenue: number;
}

export async function getSiteStats(): Promise<SiteStats> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('site_stats')
        .select('*')
        .eq('id', 1)
        .single();

    if (error) {
        console.error("Error fetching site stats:", error);
        // Fallback to zeros if stats not found (though table should be initialized)
        return {
            total_users: 0,
            total_listings: 0,
            total_transactions: 0,
            total_revenue: 0
        };
    }

    return {
        total_users: data.total_users,
        total_listings: data.total_listings,
        total_transactions: data.total_transactions,
        total_revenue: data.total_revenue
    };
}
