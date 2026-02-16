'use server';

import { createClient } from "@/lib/supabase/server";

export interface PaymentRecord {
    id: string;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
    plan_type: string; // e.g., 'premium', 'basic'
    stripe_session_id?: string;
    user: {
        id: string;
        email: string;
        full_name: string;
    } | null;
}

export type DateFilter = 'today' | 'yesterday' | 'this_month' | 'last_month' | 'this_year' | 'custom';

export async function getPayments(filter: DateFilter, startDate?: string, endDate?: string): Promise<PaymentRecord[]> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    console.log("Debug: Current User ID:", user?.id);

    if (!user) {
        console.error("Debug: No authenticated user found.");
        return [];
    }

    // Check if user is admin
    const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
    console.log("Debug: User Profile Admin Status:", profile?.is_admin);

    // Debug: Fetch raw payments count without join
    const { count, error: countError } = await supabase.from('payments').select('*', { count: 'exact', head: true });
    console.log("Debug: Raw Payments Count (RLS check):", count, "Error:", countError);

    let query = supabase
        .from('payments' as any)
        .select(`
            *,
            user:profiles(full_name)
        `)
        .order('created_at', { ascending: false });

    const now = new Date();
    let start: Date | null = null;
    let end: Date | null = null;

    switch (filter) {
        case 'today':
            start = new Date(now.setHours(0, 0, 0, 0));
            end = new Date(now.setHours(23, 59, 59, 999));
            break;
        case 'yesterday':
            const yesterday = new Date(now);
            yesterday.setDate(yesterday.getDate() - 1);
            start = new Date(yesterday.setHours(0, 0, 0, 0));
            end = new Date(yesterday.setHours(23, 59, 59, 999));
            break;
        case 'this_month':
            start = new Date(now.getFullYear(), now.getMonth(), 1);
            end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59); // End of month
            break;
        case 'last_month':
            start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
            break;
        case 'this_year':
            start = new Date(now.getFullYear(), 0, 1);
            end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
            break;
        case 'custom':
            if (startDate) start = new Date(startDate);
            if (endDate) {
                end = new Date(endDate);
                end.setHours(23, 59, 59, 999); // Include the full end date
            }
            break;
    }

    if (start) {
        query = query.gte('created_at', start.toISOString());
    }
    if (end) {
        query = query.lte('created_at', end.toISOString());
    }

    const { data, error } = await query;

    if (error) {
        console.error("Error fetching payments:", error);
        return [];
    }

    // Transform data to match interface (handling joined data)
    return data.map((item: any) => ({
        id: item.id,
        amount: item.amount,
        currency: item.currency,
        status: item.status,
        created_at: item.created_at,
        plan_type: item.plan_type,
        stripe_session_id: item.stripe_session_id,
        user: item.user ? {
            id: item.user_id, // Map user_id from payments table
            email: 'N/A',
            full_name: item.user.full_name
        } : null
    }));
}
