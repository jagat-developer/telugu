"use server";

import { createClient } from "@/lib/supabase/server";

export type UserFilterStatus = 'all' | 'active' | 'blocked';
export type UserFilterType = 'all' | 'paid' | 'free';

export interface GetUsersParams {
    page?: number;
    search?: string;
    filterStatus?: UserFilterStatus;
    filterType?: UserFilterType;
}

export async function getUsers({ page = 1, search = "", filterStatus = 'all', filterType = 'all' }: GetUsersParams) {
    const supabase = await createClient();
    const itemsPerPage = 20;

    const { data, error } = await supabase.rpc("search_users", {
        search_term: search,
        page_number: page,
        items_per_page: itemsPerPage,
        filter_status: filterStatus,
        filter_type: filterType
    });

    if (error) {
        console.error("Error fetching users:", error);
        throw new Error(error.message);
    }

    return {
        users: data || [],
        hasMore: (data || []).length === itemsPerPage
    };
}
