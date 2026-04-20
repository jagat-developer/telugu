
/**
 * Converts a string to a URL-friendly slug.
 */
export function slugify(text: string | null | undefined): string {
    if (!text) return "";
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start of text
        .replace(/-+$/, '');            // Trim - from end of text
}

/**
 * Maps database category IDs to URL-friendly slugs.
 */
const CATEGORY_MAP: Record<string, string> = {
    'buysell': 'buy-sell',
    'housing': 'real-estate',
    'services': 'services',
    'jobs': 'jobs',
    'events': 'events'
};

/**
 * Generates a descriptive, SEO-friendly product URL.
 * Structure: /[category]/[subcategory]/[listingtype]/[product-name]/[id]
 */
export function generateProductUrl(listing: {
    id: string;
    title: string;
    category_id?: string;
    sub_category_label?: string;
    sub_item_label?: string;
}) {
    const category = CATEGORY_MAP[listing.category_id || ''] || listing.category_id || 'other';
    const subcategory = slugify(listing.sub_category_label || 'all');
    const listingType = slugify(listing.sub_item_label || 'all');
    const slug = slugify(listing.title);
    
    return `/${category}/${subcategory}/${listingType}/${slug}/${listing.id}`;
}
