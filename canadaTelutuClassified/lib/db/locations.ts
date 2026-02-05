import { supabase } from "../supabase";

export interface Province {
    id: string;
    name: string;
    code: string;
}

export async function getLocations(): Promise<Province[]> {
    const { data, error } = await supabase
        .from('locations')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

    if (error) {
        console.error('Error fetching locations:', error);
        return [];
    }

    return data || [];
}
