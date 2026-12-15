import { redirect } from "next/navigation";

import { stripe } from "@/lib/stripe";

type SuccessPageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function Success({ searchParams }: SuccessPageProps) {
  const { session_id } = await searchParams;

  if (!session_id) {
    redirect("/pricing");
  }

  const { status, customer_details } = await stripe.checkout.sessions.retrieve(
    session_id,
    {
      expand: ["line_items", "payment_intent"],
    }
  );

  if (status === "open") {
    redirect("/pricing?canceled=true");
  }

  if (status === "complete") {
    
    return (
      <section id="success" className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Payment successful</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We appreciate your business! A confirmation email will be sent to{" "}
          {customer_details?.email ?? "your email address"}. If you have any
          questions, please email{" "}
          <a className="text-blue-600 underline" href="mailto:orders@example.com">
            orders@example.com
          </a>
          .
        </p>
      </section>
    );
  }

  redirect("/pricing");
}
