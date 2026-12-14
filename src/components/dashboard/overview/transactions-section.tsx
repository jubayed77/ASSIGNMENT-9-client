"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type Transaction = {
  id: string;
  date?: string;
  description?: string;
  amount?: number | string;
  status?: "pending" | "completed" | "failed" | "refunded" | string;
  method?: string;
};

type TransactionsSectionProps = {
  title?: string;
  description?: string;
  transactions?: Transaction[];
  loading?: boolean;
  /** Show a compact view (e.g. on overview). */
  limit?: number;
  className?: string;
};

function formatAmount(amount: Transaction["amount"]) {
  if (amount === undefined || amount === null || amount === "") return "—";
  if (typeof amount === "number") return `৳${amount.toLocaleString("en-US")}`;
  return amount;
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function statusStyles(status?: string) {
  const normalized = status?.toLowerCase();
  if (normalized === "completed" || normalized === "paid" || normalized === "success") {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
  }
  if (normalized === "pending") {
    return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300";
  }
  if (normalized === "failed" || normalized === "cancelled") {
    return "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300";
  }
  if (normalized === "refunded") {
    return "bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-300";
  }
  return "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300";
}

function statusLabel(status?: string) {
  if (!status) return "—";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/**
 * Transactions table/empty state.
 * Ready to be wired with real API data later — pass `transactions` and `loading`.
 */
export function TransactionsSection({
  title = "Transactions",
  description = "Your recent transaction history.",
  transactions = [],
  loading = false,
  limit,
  className,
}: TransactionsSectionProps) {
  const rows = typeof limit === "number" ? transactions.slice(0, limit) : transactions;
  const isEmpty = !loading && rows.length === 0;

  return (
    <Card className={cn("mt-6", className)}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-md" />
            ))}
          </div>
        ) : isEmpty ? (
          <div className="rounded-lg border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
            No transactions yet.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="text-muted-foreground">
                    {formatDate(tx.date)}
                  </TableCell>
                  <TableCell className="font-medium text-foreground">
                    {tx.description || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {tx.method || "—"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        statusStyles(tx.status)
                      )}
                    >
                      {statusLabel(tx.status)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium text-foreground">
                    {formatAmount(tx.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
