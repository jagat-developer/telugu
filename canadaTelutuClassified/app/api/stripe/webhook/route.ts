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
    const body = await req.text();
    const signature = (await headers()).get('stripe-signature') as string;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (err: any) {
        console.error(`Webhook Error: ${err.message}`);
        return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    // Handle the event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata;

        if (metadata?.listingId && metadata?.planType) {
            const listingId = metadata.listingId;
            const planType = metadata.planType;
            const userId = metadata.userId;

            console.log(`Payment successful for listing ${listingId}, plan ${planType}`);

            // 1. Update listing boost_plan and expiration date
            const durationDays = metadata.durationDays ? parseInt(metadata.durationDays) : 7;

            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + durationDays);

            const { error: listingError } = await supabase
                .from('listings')
                .update({
                    boost_plan: planType,
                    boost_expires_at: expiresAt.toISOString()
                })
                .eq('id', listingId);

            if (listingError) {
                console.error('Error updating listing:', listingError);
            }

            // 2. Update payment record
            const { error: paymentError } = await supabase
                .from('payments')
                .update({ status: 'completed' })
                .eq('stripe_session_id', session.id);

            if (paymentError) {
                console.error('Error updating payment record:', paymentError);
            }
        }
    } else if (event.type === 'checkout.session.expired') {
        const session = event.data.object as Stripe.Checkout.Session;

        // Update payment record to failed
        await supabase
            .from('payments')
            .update({ status: 'failed' })
            .eq('stripe_session_id', session.id);

        console.log(`Payment session expired/failed: ${session.id}`);
    } else if (event.type === 'payment_intent.payment_failed') {
        const intent = event.data.object as Stripe.PaymentIntent;

        // Find session by payment intent and mark as failed
        const { data: sessionData } = await stripe.checkout.sessions.list({
            payment_intent: intent.id,
            limit: 1
        });

        if (sessionData && sessionData.length > 0) {
            await supabase
                .from('payments')
                .update({ status: 'failed' })
                .eq('stripe_session_id', sessionData[0].id);
        }
    }

    return NextResponse.json({ received: true });
}
