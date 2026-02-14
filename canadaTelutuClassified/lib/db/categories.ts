
import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';

type CategoryRow = Database['public']['Tables']['categories']['Row'];
type SubCategoryRow = Database['public']['Tables']['sub_categories']['Row'];
type ListingTypeRow = Database['public']['Tables']['listing_types']['Row'];

export interface ListingTypeDto {
    id: number;
    label: string;
}

export interface SubCategoryDto {
    id: number;
    label: string;
    subItems?: string[];
    listingTypes?: ListingTypeDto[];
}

export interface CategoryDto {
    id: string;
    label: string;
    icon: string | null;
    subCategories?: SubCategoryDto[];
}

/**
 * Fetches the full category tree.
 * Note: For large datasets, fetch lazily. For this size, fetching all is fine for SSG/ISR.
 */
export async function getCategoriesTree(): Promise<CategoryDto[]> {
    const { data: categories, error: catError } = await supabase
        .from('categories')
        .select('*')
        .order('label');

    if (catError) throw catError;

    // We use listing_types(*) to fetch children in one go
    const { data: subCategories, error: subError } = await supabase
        .from('sub_categories')
        .select('*, listing_types(*)')
        .order('label');

    if (subError) throw subError;

    const tree: CategoryDto[] = (categories || []).map((cat) => ({
        id: cat.id,
        label: cat.label,
        icon: cat.icon,
        subCategories: (subCategories || [])
            ?.filter((sub) => sub.category_id === cat.id)
            .map((sub) => ({
                id: sub.id,
                label: sub.label,
                subItems: sub.listing_types
                    ? (sub.listing_types as ListingTypeRow[]).map(t => t.label).sort()
                    : [],
                listingTypes: sub.listing_types
                    ? (sub.listing_types as ListingTypeRow[]).sort((a, b) => {
                        if (a.label === 'Others') return 1;
                        if (b.label === 'Others') return -1;
                        return a.label.localeCompare(b.label);
                    })
                    : []
            }))
            .sort((a, b) => a.label.localeCompare(b.label))
    })).sort((a, b) => {
        const order = ['buysell', 'housing', 'services', 'jobs', 'events'];
        const indexA = order.indexOf(a.id);
        const indexB = order.indexOf(b.id);

        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;

        return a.label.localeCompare(b.label);
    });

    return tree;
}

export function findCategoryPath(categories: CategoryDto[], query: string) {
    if (!query) return null;
    const q = query.toLowerCase();

    for (const cat of categories) {
        // Match main category
        if (cat.label.toLowerCase() === q || cat.id === q) {
            return { category: cat };
        }

        if (cat.subCategories) {
            for (const sub of cat.subCategories) {
                // Match subcategory
                if (sub.label.toLowerCase() === q) {
                    return { category: cat, subCategory: sub };
                }

                // Match sub-item
                if (sub.subItems?.some(item => item.toLowerCase() === q)) {
                    return { category: cat, subCategory: sub, subItem: q };
                }
            }
        }
    }
    return null;
}
