import { Suspense } from "react";

import { PaymentGuard } from "@/components/PaymentGuard";
import PaymentSuccessContent from "@/components/PaymentSuccessContent";

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentGuard requireSessionId>
        <PaymentSuccessContent />
      </PaymentGuard>
    </Suspense>
  );
}
