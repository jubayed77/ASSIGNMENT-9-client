"use client";

import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/dashboard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function TransactionsPage() {
  const { data: session } = authClient.useSession();
  const role = normalizeRole(session?.user?.role);
  const isAdmin = role === "admin";

  return (
    <div className="mx-auto w-full max-w-6xl">
      <h2 className="text-2xl font-bold text-foreground">Transactions</h2>

      <Card className="mt-5">
        <CardHeader>
          <CardTitle className="text-base">Transaction history</CardTitle>
          <CardDescription>
            {isAdmin
              ? "No transactions to show yet."
              : "No transactions to show yet."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-lg border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
            No transactions yet.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
