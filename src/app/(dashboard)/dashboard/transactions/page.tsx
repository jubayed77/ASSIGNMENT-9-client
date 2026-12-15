"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CreditCard,
  RefreshCw,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/dashboard";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ─── Types ──────────────────────────────────────────────────────────

type Payment = {
  _id?: string;
  sessionId?: string;
  stripeSessionId?: string;
  status?: string;
  payment_status?: string;
  paymentStatus?: string;
  customer_email?: string;
  userEmail?: string;
  userId?: string;
  userRole?: string;
  planName?: string;
  amount?: number;
  currency?: string;
  transactionId?: string;
  paidAt?: string;
  payment_date?: string;
  // Optional name field if backend provides it
  userName?: string;
  customer_name?: string;
};

type LoadState = "loading" | "success" | "error";

// ─── Helpers ────────────────────────────────────────────────────────

function formatAmount(amount?: number, currency?: string) {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount)))
    return "—";
  const value = Number(amount);
  const cur = (currency ?? "usd").toLowerCase();
  if (cur === "usd" || cur === "$") return `$${value.toLocaleString("en-US")}`;
  if (cur === "bdt" || cur === "৳") return `৳${value.toLocaleString("en-US")}`;
  return `${value.toLocaleString("en-US")} ${cur.toUpperCase()}`;
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function planLabel(planName?: string) {
  const raw = (planName ?? "").toLowerCase();
  if (raw === "pro-student") return "Pro Student";
  if (raw === "pro-mentor") return "Pro Mentor";
  if (raw === "free") return "Free";
  return planName || "—";
}

function roleLabel(role?: string) {
  const raw = (role ?? "").toLowerCase();
  if (raw === "mentor" || raw === "tutor") return "Mentor";
  if (raw === "admin") return "Admin";
  if (raw === "student") return "Student";
  return role || "—";
}

// ─── Page ───────────────────────────────────────────────────────────

export default function TransactionsPage() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const role = normalizeRole(session?.user?.role);
  const user = session?.user;

  const [payments, setPayments] = useState<Payment[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [reloadToken, setReloadToken] = useState(0);

  // ── Fetch payments based on role ──
  useEffect(() => {
    if (sessionPending) return;
    if (!user?.email) return;

    const controller = new AbortController();
    const email = user.email;

    async function loadPayments() {
      setState("loading");
      try {
        const url =
          role === "admin"
            ? `${API_BASE}/payments`
            : `${API_BASE}/payments/my?email=${encodeURIComponent(email)}`;

        const res = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const data = (await res.json()) as unknown;
        const list = Array.isArray(data)
          ? (data as Payment[])
          : ((data as { payments?: Payment[] }).payments ?? []);

        if (controller.signal.aborted) return;
        setPayments(list);
        setState("success");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState("error");
      }
    }

    void loadPayments();
    return () => controller.abort();
  }, [user?.email, role, sessionPending, reloadToken]);

  // ── Loading ──
  if (sessionPending || state === "loading") {
    return <TransactionsSkeleton />;
  }

  // ── Error ──
  if (state === "error") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border/50 bg-card/60 py-20 text-center shadow-sm">
        <AlertCircle className="size-10 text-destructive" />
        <p className="text-base font-semibold text-foreground">
          Couldn&apos;t load transactions
        </p>
        <p className="text-sm text-muted-foreground">
          Make sure the API is running.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-1"
          onClick={() => setReloadToken((v) => v + 1)}
        >
          <RefreshCw className="size-4" />
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 flex items-center justify-center">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Transactions
        </h2>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm">
        <Table className="min-w-[720px]">
          <TableHeader className="bg-accent/70 dark:bg-accent/40">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                User
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Email
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Role
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Plan
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Amount
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Transaction ID
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Date
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {payments.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={7} className="h-56 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <CreditCard className="size-8 text-muted-foreground/50" />
                    <p className="text-sm font-medium text-foreground">
                      No transactions yet
                    </p>
                    <p className="text-xs text-muted-foreground">
                      When a transaction happens, it will show up here.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              payments.map((p, index) => {
                const email = p.userEmail ?? p.customer_email ?? "—";
                const name = p.userName ?? p.customer_name ?? email.split("@")[0] ?? "—";
                const txnId = p.transactionId ?? p._id ?? "—";
                const dateVal = p.paidAt ?? p.payment_date ?? "";

                return (
                  <TableRow
                    key={p._id ?? txnId ?? index}
                    className="border-border/40 hover:bg-accent/30"
                  >
                    {/* User */}
                    <TableCell className="px-5 py-3.5 text-sm font-medium text-foreground">
                      {name}
                    </TableCell>

                    {/* Email */}
                    <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
                      {email}
                    </TableCell>

                    {/* Role */}
                    <TableCell className="px-5 py-3.5 text-sm text-foreground">
                      {roleLabel(p.userRole)}
                    </TableCell>

                    {/* Plan */}
                    <TableCell className="px-5 py-3.5 text-sm text-foreground">
                      {planLabel(p.planName)}
                    </TableCell>

                    {/* Amount */}
                    <TableCell className="px-5 py-3.5 text-sm font-semibold text-foreground">
                      {formatAmount(p.amount, p.currency)}
                    </TableCell>

                    {/* Transaction ID */}
                    <TableCell className="px-5 py-3.5 text-sm font-mono text-muted-foreground">
                      {txnId}
                    </TableCell>

                    {/* Date */}
                    <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
                      {formatDate(dateVal)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── Skeleton ───────────────────────────────────────────────────────

function TransactionsSkeleton() {
  return (
    <div className="w-full animate-pulse">
      <div className="mb-6 flex items-center justify-center">
        <div className="h-7 w-44 rounded-lg bg-muted" />
      </div>

      <div className="overflow-hidden rounded-xl border border-border/50">
        <div className="h-11 bg-muted/50" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 border-b border-border/30 bg-card" />
        ))}
      </div>
    </div>
  );
}
