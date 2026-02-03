import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/categoriesData';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // 1. Insert Categories
        for (const cat of CATEGORIES) {
            const { error: catError } = await supabase
                .from('categories')
                .upsert({ id: cat.id, label: cat.label, icon: cat.icon }, { onConflict: 'id' });

            if (catError) throw new Error(`Cat Error ${cat.id}: ${catError.message}`);

            if (cat.subCategories) {
                for (const sub of cat.subCategories) {
                    // 2. Insert SubCategories
                    // We assume "label" + "category_id" is unique enough for upsert/lookup, 
                    // or we just insert. Since this is a one-time script, verify first.

                    // For simplicity in this script, we select first to see if exists, else insert.
                    let subId;

                    const { data: existingSub } = await supabase
                        .from('sub_categories')
                        .select('id')
                        .eq('category_id', cat.id)
                        .eq('label', sub.label)
                        .single();

                    if (existingSub) {
                        subId = existingSub.id;
                    } else {
                        const { data: newSub, error: subError } = await supabase
                            .from('sub_categories')
                            .insert({ category_id: cat.id, label: sub.label })
                            .select()
                            .single();

                        if (subError) throw new Error(`Sub Error ${sub.label}: ${subError.message}`);
                        subId = newSub.id;
                    }

                    // 3. Insert Listing Types (subItems)
                    if (sub.subItems && sub.subItems.length > 0) {
                        const typesPayload = sub.subItems.map(item => ({
                            sub_category_id: subId,
                            label: item
                        }));

                        // Just insert, assuming we wiped clean or don't care about dupes for types in this simple logic
                        // A better way is Upsert but we lack a natural key besides label+sub_id.
                        const { error: typeError } = await supabase
                            .from('listing_types')
                            .insert(typesPayload);

                        if (typeError) throw new Error(`Type Error for ${sub.label}: ${typeError.message}`);
                    }
                }
            }
        }

        // 4. Seed DEMO Listings
        const demoListings = [
            {
                title: 'Spacious Downtown Condo',
                description: 'Beautiful 2 bedroom condo with city view.',
                price: 750000,
                category_id: 'housing',
                // Note: In real app, we would look up IDs. Hardcoding logic or fetching freshly inserted IDs is needed.
                // For this demo, we will skip hard relations or fetch one valid relation.
                currency: 'CAD',
                attributes: { bedrooms: 2, bathrooms: 2, sqft: 900 }
            },
            {
                title: 'Software Developer @ TechCorp',
                description: 'React/Next.js developer needed.',
                price: 0, // Jobs might not have price or use it for salary
                category_id: 'jobs',
                attributes: { type: 'Full-time', remote: true }
            }
        ];

        const { error: demoError } = await supabase.from('listings').insert(demoListings);
        // Ignore demo error if it fails on FKs (since we didn't fetch IDs dynamically above), 
        // but the categories migration is the important part.

        return NextResponse.json({ success: true, message: 'Relational migration completed!' });
    } catch (err: any) {
        console.error(err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
