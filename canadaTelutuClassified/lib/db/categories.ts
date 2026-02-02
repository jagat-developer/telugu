
import { supabase } from '@/lib/supabase';

export interface CategoryDto {
    id: string;
    label: string;
    icon: string | null;
    subCategories?: SubCategoryDto[];
}

export interface SubCategoryDto {
    id: number;
    label: string;
    subItems?: string[];
    listingTypes?: ListingTypeDto[];
}

export interface ListingTypeDto {
    id: number;
    label: string;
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

    const { data: subCategories, error: subError } = await supabase
        .from('sub_categories')
        .select('*, listing_types(*)')
        .order('label');

    if (subError) throw subError;

    // Manual assembly in JS to create the tree structure
    // (Supabase can do deep nesting but sometimes separate queries are easier to type/manage)

    const tree: CategoryDto[] = categories.map((cat) => ({
        ...cat,
        subCategories: subCategories
            ?.filter((sub) => sub.category_id === cat.id)
            .map((sub) => ({
                id: sub.id,
                label: sub.label,
                subItems: sub.listing_types?.map((t: any) => t.label).sort() || [],
                listingTypes: sub.listing_types?.sort((a: any, b: any) => a.label.localeCompare(b.label))
            }))
            .sort((a, b) => a.label.localeCompare(b.label))
    }));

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
