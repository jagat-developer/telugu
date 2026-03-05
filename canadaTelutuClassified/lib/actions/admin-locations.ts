"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createLocation(data: { name: string; code?: string; type: 'state' | 'city'; parent_id?: string }) {
    try {
        const supabase = await createClient();

        // 1. Check for duplication (Case-insensitive)
        const { data: existing } = await supabase
            .from('locations')
            .select('id')
            .ilike('name', data.name)
            .eq('type', data.type)
            .maybeSingle();

        if (existing) {
            return { success: false, error: `${data.type === 'state' ? 'State' : 'City'} with this name already exists.` };
        }

        // 2. Auto-generate code if not provided
        let locationCode = data.code;
        if (!locationCode) {
            // Simple logic: Take first 3 letters, uppercase them
            // In a more complex app, we might want a proper slug or lookup table
            locationCode = data.name.substring(0, 3).toUpperCase();
        }

        const insertData: any = {
            name: data.name,
            code: locationCode,
            type: data.type,
            is_active: true
        };

        if (data.parent_id) {
            insertData.parent_id = data.parent_id;
        }

        const { data: newLocation, error } = await supabase
            .from('locations')
            .insert(insertData)
            .select()
            .single();

        if (error) throw error;

        revalidatePath('/admin/locations');
        return { success: true, count: 1 };
    } catch (error: any) {
        console.error("Error creating location:", error);
        return { success: false, error: error.message };
    }
}

export async function updateLocation(id: string, data: { name: string; code?: string; is_active?: boolean }) {
    try {
        const supabase = await createClient();

        // 1. Check for duplication (excluding current ID)
        const { data: existing } = await supabase
            .from('locations')
            .select('id, type')
            .ilike('name', data.name)
            .neq('id', id)
            .maybeSingle();

        if (existing) {
            return { success: false, error: `${existing.type === 'state' ? 'State' : 'City'} with this name already exists.` };
        }

        const updateData: any = {
            name: data.name
        };

        // If code is not provided but name changed, we might want to update the code too
        // For now, only update code if it's explicitly passed (usually not from UI for states anymore)
        if (data.code) {
            updateData.code = data.code;
        } else if (!data.code) {
            // If name is changing, we update the code too
            updateData.code = data.name.substring(0, 3).toUpperCase();
        }

        if (data.is_active !== undefined) {
            updateData.is_active = data.is_active;
        }

        const { error } = await supabase
            .from('locations')
            .update(updateData)
            .eq('id', id);

        if (error) throw error;

        revalidatePath('/admin/locations');
        return { success: true };
    } catch (error: any) {
        console.error("Error updating location:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteLocation(id: string) {
    try {
        const supabase = await createClient();

        // Let cascade handle children (cities) or display an error if constrained
        const { error } = await supabase
            .from('locations')
            .delete()
            .eq('id', id);

        if (error) throw error;

        revalidatePath('/admin/locations');
        return { success: true };
    } catch (error: any) {
        console.error("Error deleting location:", error);
        return { success: false, error: error.message };
    }
}

export async function toggleLocationStatus(id: string, currentStatus: boolean) {
    try {
        const supabase = await createClient();
        const newStatus = !currentStatus;

        // Update the location itself
        const { data: updatedLocation, error } = await supabase
            .from('locations')
            .update({ is_active: newStatus })
            .eq('id', id)
            .select('type')
            .single();

        if (error) throw error;

        // If it's a state and being disabled, also disable all its cities
        // If it's a state and being enabled, we enable all its cities for consistency
        if (updatedLocation.type === 'state') {
            const { error: cascadeError } = await supabase
                .from('locations')
                .update({ is_active: newStatus })
                .eq('parent_id', id)
                .eq('type', 'city');

            if (cascadeError) throw cascadeError;
        }

        revalidatePath('/admin/locations');
        return { success: true };
    } catch (error: any) {
        console.error("Error toggling location status:", error);
        return { success: false, error: error.message };
    }
}
