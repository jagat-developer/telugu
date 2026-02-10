import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-01-27.acacia' as any,
});

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
    try {
        const { listingId, planType } = await req.json();

        if (!listingId || !planType) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        // Fetch plan details from database
        const { data: plan, error: planError } = await supabase
            .from('premium_plans')
            .select('*')
            .eq('id', planType)
            .single();

        if (planError || !plan) {
            return NextResponse.json({ error: 'Invalid or missing premium plan' }, { status: 400 });
        }

        const amount = plan.price;
        const planLabel = `${plan.label} (${plan.duration_days} Days)`;

        // Get listing details to ensure it exists and get title
        const { data: listing, error: listingError } = await supabase
            .from('listings')
            .select('title, user_id')
            .eq('id', listingId)
            .single();

        if (listingError || !listing) {
            console.error(`Checkout Error: Listing ${listingId} not found. Error:`, listingError);
            return NextResponse.json({
                error: 'Listing not found',
                details: listingError?.message,
                receivedId: listingId
            }, { status: 404 });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'cad',
                        product_data: {
                            name: `${planLabel}: ${listing.title}`,
                            description: `Increase visibility for your ad: ${listing.title}`,
                        },
                        unit_amount: amount * 100, // Stripe expects cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/my-ads?payment=success&listingId=${listingId}`,
            cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/my-ads?payment=cancelled`,
            metadata: {
                listingId,
                planType,
                userId: listing.user_id,
                durationDays: plan.duration_days.toString(),
            },
        });

        // Create a pending payment record
        await supabase.from('payments').insert({
            listing_id: listingId,
            user_id: listing.user_id,
            stripe_session_id: session.id,
            amount,
            plan_type: planType,
            status: 'pending',
        });

        return NextResponse.json({ url: session.url });
    } catch (err: any) {
        console.error('Stripe Checkout Error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
