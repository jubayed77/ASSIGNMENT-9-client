import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { stripe } from "@/lib/stripe";
import { getUserSession } from "@/lib/server";
import { APP_URL } from "@/lib/action";

type CheckoutPlanType = "pro-mentor" | "pro-student";

const STRIPE_PRICE_IDS: Record<CheckoutPlanType, string> = {
    "pro-mentor": process.env.STRIPE_PRICE_PRO_MENTOR as string,
    "pro-student": process.env.STRIPE_PRICE_PRO_STUDENT as string,
};

function isCheckoutPlanType(value: unknown): value is CheckoutPlanType {
    return value === "pro-mentor" || value === "pro-student";
}

export async function POST(req: Request) {
    const userSession = await getUserSession();

    if (!userSession?.user) {
        return NextResponse.json(
            { error: "You must be logged in to subscribe." },
            { status: 401 }
        );
    }

    const user = userSession.user as typeof userSession.user & {
        plan?: string | null;
        premium?: boolean | null;
    };
    const userRole = (user.role ?? "").toLowerCase();
    const isMentor = userRole === "mentor";
    const isStudent = userRole === "student";
    const isPro = user.plan === "pro" || user.premium === true;

    if (userRole === "admin") {
        return NextResponse.json(
            { error: "Admin accounts do not need a subscription." },

        );
    }

    if (isPro) {
        return NextResponse.json(
            { error: "You are already on the Pro plan." },

        );
    }

    try {
        const body = (await req.json().catch(() => ({}))) as {
            planType?: unknown;
        };
        const planType = body.planType;

        if (!isCheckoutPlanType(planType)) {
            return NextResponse.json(
                { error: "Invalid or missing planType." },
                { status: 400 }
            );
        }

        if (planType === "pro-mentor" && !isMentor) {
            return NextResponse.json(
                { error: "Only mentors can purchase the Pro Mentor plan." },
                { status: 403 }
            );
        }
        if (planType === "pro-student" && !isStudent) {
            return NextResponse.json(
                { error: "Only students can purchase the Pro Student plan." },
                { status: 403 }
            );
        }

        const priceId = STRIPE_PRICE_IDS[planType];
        if (!priceId) {
            return NextResponse.json(
                { error: `Missing Stripe Price ID for ${planType}. Check .env.local` },
                { status: 500 }
            );
        }

        const headersList = await headers();
        const origin = headersList.get("origin") ?? APP_URL;

        if (!origin) {
            return NextResponse.json(
                { error: "Missing request origin." },
                { status: 400 }
            );
        }

        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: "payment",
            customer_email: userSession.user.email,
            metadata: {
                userId: userSession.user.id,
                planType,
                userEmail: userSession.user.email,
                userRole,
            },
            // Stripe success হলে dedicated success page এ যাবে (session_id verify করার জন্য)
            success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            // Stripe cancel হলে dedicated cancel page এ যাবে
            cancel_url: `${origin}/payment/cancel?canceled=true`,
        });

        if (!session.url) {
            return NextResponse.json(
                { error: "Stripe did not return a checkout URL." },
                { status: 500 }
            );
        }

        return NextResponse.json({ url: session.url });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Checkout failed.";
        console.error("Stripe checkout error:", message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}