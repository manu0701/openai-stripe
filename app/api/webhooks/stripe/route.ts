import { stripe } from '@/lib/stripe';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(req: Request) {
    const body = await req.text();
    const signature = (await headers()).get('Stripe-Signature') as string;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (error: unknown) {
        return new NextResponse(`Webhook Error: ${error instanceof Error ? error.message : 'Unknown error'}`, { status: 400 });
    }

    const session = event.data.object as Stripe.Checkout.Session;

    if (event.type === 'checkout.session.completed') {
        // Retrieve the subscription details from Stripe.
        // For one-time payments, we just check the metadata or product.
        // Assuming we passed the user ID in metadata.

        const userId = session.metadata?.userId;
        const creditsToAdd = parseInt(session.metadata?.credits || '0');

        if (userId && creditsToAdd > 0) {
            // Update user credits in Supabase
            const { error } = await supabaseAdmin.rpc('increment_credits', {
                user_id: userId,
                amount: creditsToAdd
            });

            // If RPC fails (maybe function doesn't exist yet), try direct update
            if (error) {
                console.error('RPC failed, trying direct update', error);
                // Fetch current credits
                const { data: profile } = await supabaseAdmin
                    .from('profiles')
                    .select('credits')
                    .eq('id', userId)
                    .single();

                if (profile) {
                    await supabaseAdmin
                        .from('profiles')
                        .update({ credits: (profile.credits || 0) + creditsToAdd })
                        .eq('id', userId);
                }
            }
        }
    }

    return new NextResponse(null, { status: 200 });
}
