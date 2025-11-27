import { stripe } from '@/lib/stripe';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { userId } = body;

        // Create Checkout Sessions from body params.
        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    // Provide the exact Price ID (for example, pr_1234) of the product you want to sell
                    // or define price_data inline
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: '5 Analysis Credits',
                            description: 'Bundle of 5 credits for website analysis',
                        },
                        unit_amount: 1000, // $10.00
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
            metadata: {
                userId: userId,
                credits: '5'
            }
        });

        return NextResponse.json({ url: session.url });
    } catch (err: unknown) {
        console.error('Error creating checkout session:', err);
        let statusCode = 500;
        let errorMessage = 'An unknown error occurred';

        if (err instanceof Stripe.StripeError) {
            statusCode = err.statusCode || 500;
            errorMessage = err.message;
        } else if (err instanceof Error) {
            errorMessage = err.message;
        }

        return NextResponse.json(
            { error: errorMessage },
            { status: statusCode }
        );
    }
}
