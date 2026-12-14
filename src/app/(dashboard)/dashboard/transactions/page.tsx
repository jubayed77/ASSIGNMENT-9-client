"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CircleDollarSign,
  Clock,
  CreditCard,
  ReceiptText,
  Search,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type TransactionStatus = "completed" | "pending" | "failed" | "refunded";
type PaymentMethod = "bKash" | "Nagad" | "Card" | "Bank";

type Transaction = {
  id: string;
  date: string; // ISO date
  description: string;
  studentName: string;
  mentorName: string;
  method: PaymentMethod;
  amount: number; // BDT
  status: TransactionStatus;
  reference: string;
};

/**
 * TODO: Replace with real API data.
 * Example: fetch transactions for the signed-in user from your backend, e.g.
 *   GET ${process.env.NEXT_PUBLIC_API_URL}/transactions?role=...&userId=...
 * then set the result into state.
 */
const DEMO_TRANSACTIONS: Transaction[] = [];

const statusConfig: Record<
  TransactionStatus,
  { label: string; className: string }
> = {
  completed: {
    label: "Completed",
    className:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  },
  pending: {
    label: "Pending",
    className:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20",
  },
  failed: {
    label: "Failed",
    className: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/20",
  },
  refunded: {
    label: "Refunded",
    className:
      "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/20",
  },
};

function formatAmount(amount: number) {
  return `৳${amount.toLocaleString("en-US")}`;
}

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: TransactionStatus }) {
  const config = statusConfig[status];
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 rounded-full px-2.5 text-[11px] font-semibold",
        config.className
      )}
    >
      {config.label}
    </Badge>
  );
}

type Filter = "all" | TransactionStatus;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export default function TransactionsPage() {
  const { data: session } = authClient.useSession();
  const role = normalizeRole(session?.user?.role);

  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  // TODO: replace with data fetched from your API.
  const transactions: Transaction[] = DEMO_TRANSACTIONS;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filter !== "all" && t.status !== filter) return false;
      if (!q) return true;
      return (
        t.description.toLowerCase().includes(q) ||
        t.studentName.toLowerCase().includes(q) ||
        t.mentorName.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        t.method.toLowerCase().includes(q)
      );
    });
  }, [transactions, filter, query]);

  const totalAmount = transactions
    .filter((t) => t.status === "completed")
    .reduce((sum, t) => sum + t.amount, 0);
  const completedCount = transactions.filter(
    (t) => t.status === "completed"
  ).length;
  const pendingCount = transactions.filter((t) => t.status === "pending").length;
  const refundedAmount = transactions
    .filter((t) => t.status === "refunded")
    .reduce((sum, t) => sum + t.amount, 0);

  const roleSubtitle =
    role === "admin"
      ? "Track all platform payments and transaction activity."
      : role === "mentor"
        ? "See payments you’ve received from students."
        : "See your payment history for tuitions and sessions.";

  const counterpartyHeader =
    role === "admin" ? "Student / Tutor" : role === "mentor" ? "Student" : "Tutor";

  const amountLabel =
    role === "mentor" ? "Total Received" : role === "student" ? "Total Paid" : "Total Volume";

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Transactions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{roleSubtitle}</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <ReceiptText className="size-3.5 text-indigo-500" />
          {transactions.length} total records
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<CircleDollarSign className="size-5" />}
          iconClass="bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
          label={amountLabel}
          value={formatAmount(totalAmount)}
          note="Completed transactions"
        />
        <SummaryCard
          icon={<ArrowUpRight className="size-5" />}
          iconClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
          label="Completed"
          value={String(completedCount)}
          note="Successful payments"
        />
        <SummaryCard
          icon={<Clock className="size-5" />}
          iconClass="bg-amber-500/10 text-amber-600 dark:text-amber-300"
          label="Pending"
          value={String(pendingCount)}
          note="Awaiting confirmation"
        />
        <SummaryCard
          icon={<ArrowDownLeft className="size-5" />}
          iconClass="bg-sky-500/10 text-sky-600 dark:text-sky-300"
          label="Refunded"
          value={formatAmount(refundedAmount)}
          note="Returned to payer"
        />
      </div>

      {/* Filters + search */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((item) => {
            const active = filter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-indigo-500 text-white shadow-sm shadow-indigo-500/30"
                    : "bg-card text-muted-foreground border border-border/60 hover:text-foreground hover:bg-accent"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions..."
            className="h-9 rounded-full border-border/60 bg-card pl-9 text-sm"
            aria-label="Search transactions"
          />
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-border/50 bg-card/60 shadow-sm backdrop-blur-sm dark:bg-card/70">
        <Table className="min-w-[860px]">
          <TableHeader className="bg-accent/70 dark:bg-accent/40">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Transaction ID
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Date
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Description
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                {counterpartyHeader}
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Method
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Amount
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filtered.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={7} className="h-56 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <CreditCard className="size-8 text-muted-foreground/50" />
                    <p className="text-sm font-medium text-foreground">
                      No transactions found
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {query || filter !== "all"
                        ? "Try adjusting your search or filter."
                        : "When a transaction happens, it will show up here."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((t) => (
                <TableRow
                  key={t.id}
                  className="border-border/40 hover:bg-accent/30"
                >
                  <TableCell className="px-5 py-3.5">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {t.reference}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {t.id}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
                    {formatDate(t.date)}
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-sm text-foreground">
                    {t.description}
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-sm text-foreground">
                    {role === "admin" ? (
                      <div className="flex flex-col">
                        <span>{t.studentName}</span>
                        <span className="text-[11px] text-muted-foreground">
                          to {t.mentorName}
                        </span>
                      </div>
                    ) : role === "mentor" ? (
                      t.studentName
                    ) : (
                      t.mentorName
                    )}
                  </TableCell>
                  <TableCell className="px-5 py-3.5">
                    <span className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                      {t.method}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-sm font-semibold text-foreground">
                    {formatAmount(t.amount)}
                  </TableCell>
                  <TableCell className="px-5 py-3.5">
                    <StatusBadge status={t.status} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground">
        Showing {filtered.length} of {transactions.length} transactions.
      </p>
    </div>
  );
}

function SummaryCard({
  icon,
  iconClass,
  label,
  value,
  note,
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <Card className="border-border/50 bg-card/70 shadow-sm">
      <CardContent className="flex items-start gap-4 p-4">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            iconClass
          )}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
            {value}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{note}</p>
        </div>
      </CardContent>
    </Card>
  );
}
