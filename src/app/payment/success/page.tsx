import { Suspense } from "react";

import { PaymentGuard } from "@/components/PaymentGuard";
import PaymentSuccessContent from "@/components/PaymentSuccessContent";

/** Stripe success page — only reachable with a valid session_id. */
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentGuard requireSessionId>
        <PaymentSuccessContent />
      </PaymentGuard>
    </Suspense>
  );
}
