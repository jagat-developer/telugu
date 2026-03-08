'use server';

import { createClient } from "@/lib/supabase/server";

export interface SiteStats {
    total_users: number;
    total_listings: number;
    total_transactions: number;
    total_revenue: number;
    total_sold_ads: number;
    total_active_ads: number;
    total_inactive_ads: number;
    total_pending_ads: number;
    total_paid_users: number;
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
            total_revenue: 0,
            total_sold_ads: 0,
            total_active_ads: 0,
            total_inactive_ads: 0,
            total_pending_ads: 0,
            total_paid_users: 0,
        };
    }

    return {
        total_users: data.total_users || 0,
        total_listings: data.total_listings || 0,
        total_transactions: data.total_transactions || 0,
        total_revenue: data.total_revenue || 0,
        total_sold_ads: data.total_sold_ads || 0,
        total_active_ads: data.total_active_ads || 0,
        total_inactive_ads: data.total_inactive_ads || 0,
        total_pending_ads: data.total_pending_ads || 0,
        total_paid_users: data.total_paid_users || 0,
    };
}
