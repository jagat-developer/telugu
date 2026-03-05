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
        const { listingId, planType, listingFee } = await req.json();

        if (!listingId) {
            return NextResponse.json({ error: 'Missing listingId' }, { status: 400 });
        }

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

        const lineItems = [];
        let totalAmount = 0;
        let planDetails = null;

        // 1. Handle Listing Fee if present
        if (listingFee && listingFee > 0) {
            lineItems.push({
                price_data: {
                    currency: 'cad',
                    product_data: {
                        name: `Listing Fee: ${listing.title}`,
                        description: `Fee for Posting in Category/Subcategory (Limit Exceeded)`,
                    },
                    unit_amount: Math.round(listingFee * 100),
                },
                quantity: 1,
            });
            totalAmount += listingFee;
        }

        // 2. Handle Boost Plan if present and not 'basic_listing'
        if (planType && planType !== 'basic_listing') {
            const { data: plan, error: planError } = await supabase
                .from('premium_plans')
                .select('*')
                .eq('id', planType)
                .single();

            if (planError || !plan) {
                return NextResponse.json({ error: 'Invalid or missing premium plan' }, { status: 400 });
            }

            planDetails = plan;
            lineItems.push({
                price_data: {
                    currency: 'cad',
                    product_data: {
                        name: `${plan.label}: ${listing.title}`,
                        description: `Increase visibility for your ad: ${listing.title}`,
                    },
                    unit_amount: Math.round(plan.price * 100),
                },
                quantity: 1,
            });
            totalAmount += plan.price;
        }

        if (lineItems.length === 0) {
            return NextResponse.json({ error: 'No items to purchase' }, { status: 400 });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/my-ads?payment=success&listingId=${listingId}`,
            cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/my-ads?payment=cancelled`,
            metadata: {
                listingId,
                planType: planType || 'none',
                listingFee: (listingFee || 0).toString(),
                userId: listing.user_id,
                durationDays: planDetails?.duration_days?.toString() || '0',
            },
        });

        // Create a pending payment record
        await supabase.from('payments').insert({
            listing_id: listingId,
            user_id: listing.user_id,
            stripe_session_id: session.id,
            amount: totalAmount,
            plan_type: planType === 'basic_listing' ? null : planType,
            status: 'pending',
            metadata: {
                listing_fee: listingFee || 0,
                boost_plan: planType === 'basic_listing' ? null : planType
            }
        });

        return NextResponse.json({ url: session.url });
    } catch (err: any) {
        console.error('Stripe Checkout Error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
