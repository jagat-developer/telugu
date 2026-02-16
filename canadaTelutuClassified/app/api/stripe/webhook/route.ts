import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { headers } from 'next/headers';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-01-27.acacia' as any,
});

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
    console.log('--- Stripe Webhook Received ---');
    const body = await req.arrayBuffer();
    const buffer = Buffer.from(body);
    const signature = (await headers()).get('stripe-signature') as string;

    if (!signature) {
        console.error('Webhook Error: No stripe-signature header');
        return NextResponse.json({ error: 'No stripe-signature header' }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            buffer,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
        console.log(`Webhook Event Verified: ${event.type}`);
    } catch (err: any) {
        console.error(`Webhook Signature Verification Failed: ${err.message}`);
        return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    // Handle the event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata;

        console.log('Metadata:', JSON.stringify(metadata, null, 2));

        if (metadata?.listingId && metadata?.planType) {
            const listingId = metadata.listingId;
            const planType = metadata.planType;
            const durationDays = metadata.durationDays ? parseInt(metadata.durationDays) : 7;

            console.log(`Processing Boost: Listing=${listingId}, Plan=${planType}, Days=${durationDays}`);

            const expiresAt = new Date();
            if (durationDays === -1) {
                expiresAt.setFullYear(9999, 11, 31); // Dec 31, 9999
            } else {
                expiresAt.setDate(expiresAt.getDate() + durationDays);
            }

            // 1. Update listing boost_plan and expiration date
            const { data: updateListing, error: listingError } = await supabase
                .from('listings')
                .update({
                    boost_plan: planType,
                    boost_expires_at: expiresAt.toISOString()
                })
                .eq('id', listingId)
                .select();

            if (listingError) {
                console.error('Database Error (Updating Listing):', listingError);
            } else {
                console.log('Listing Boost Updated Successfully:', JSON.stringify(updateListing, null, 2));
            }

            // 2. Update payment record
            const { error: paymentError } = await supabase
                .from('payments')
                .update({ status: 'completed' })
                .eq('stripe_session_id', session.id);

            if (paymentError) {
                console.error('Database Error (Updating Payment):', paymentError);
            } else {
                console.log('Payment Status Marked as Completed');
            }
        } else {
            console.warn('Webhook warning: Missing metadata (listingId or planType)');
        }
    } else if (event.type === 'checkout.session.expired') {
        const session = event.data.object as Stripe.Checkout.Session;
        await supabase
            .from('payments')
            .update({ status: 'failed' })
            .eq('stripe_session_id', session.id);
        console.log(`Payment session expired: ${session.id}`);
    }

    return NextResponse.json({ received: true });
}
