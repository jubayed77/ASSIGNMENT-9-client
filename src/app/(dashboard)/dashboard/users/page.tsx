"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ChevronDown, RefreshCw, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const USERS_API = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/users`;

/** Shape of a user document returned by GET /users. */
type ApiUser = {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  premium?: boolean;
  createdAt?: string;
};

type LoadState = "loading" | "success" | "error";

const roleLabels: Record<string, string> = {
  admin: "Admin",
  mentor: "Mentor",
  tutor: "Mentor",
  student: "Student",
};

function roleLabel(role: string | undefined) {
  const key = role?.trim().toLowerCase() ?? "";
  if (!key) return "—";
  return roleLabels[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

const joinedFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
});

function formatJoined(value: string | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return joinedFormatter.format(date);
}

function userKey(user: ApiUser, index: number) {
  return user._id ?? user.id ?? user.email ?? `user-${index}`;
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          <TableCell className="px-4 py-3">
            <Skeleton className="h-4 w-32" />
          </TableCell>
          <TableCell className="px-4 py-3">
            <Skeleton className="h-4 w-44" />
          </TableCell>
          <TableCell className="px-4 py-3">
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell className="px-4 py-3">
            <Skeleton className="h-4 w-12" />
          </TableCell>
          <TableCell className="px-4 py-3">
            <Skeleton className="h-4 w-14" />
          </TableCell>
          <TableCell className="px-4 py-3">
            <Skeleton className="h-7 w-20" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [reloadToken, setReloadToken] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(USERS_API, { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json() as Promise<unknown>;
      })
      .then((data: unknown) => {
        if (controller.signal.aborted) return;
        setUsers(Array.isArray(data) ? (data as ApiUser[]) : []);
        setState("success");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setState("error");
      });

    return () => controller.abort();
  }, [reloadToken]);

  const handleRetry = () => {
    setState("loading");
    setReloadToken((token) => token + 1);
  };

  const handleRemove = async (user: ApiUser) => {
    const id = user._id ?? user.id;
    if (!id) return;

    const label = user.name?.trim() || user.email?.trim() || "this user";
    const confirmed = window.confirm(`Remove ${label}? This cannot be undone.`);
    if (!confirmed) return;

    setDeletingId(id);
    try {
      const response = await fetch(`${USERS_API}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      setUsers((current) => current.filter((item) => (item._id ?? item.id) !== id));
    } catch {
      window.alert("Could not remove the user. Make sure the server is running.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
        <Table>
          <TableCaption className="sr-only">
            MentorLagbe users and their plans
          </TableCaption>

          <TableHeader className="bg-accent/70">
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="h-10 px-4 text-[11px] font-semibold tracking-wider text-primary uppercase">
                Name
              </TableHead>
              <TableHead className="h-10 px-4 text-[11px] font-semibold tracking-wider text-primary uppercase">
                Email
              </TableHead>
              <TableHead className="h-10 px-4 text-[11px] font-semibold tracking-wider text-primary uppercase">
                Role
              </TableHead>
              <TableHead className="h-10 px-4 text-[11px] font-semibold tracking-wider text-primary uppercase">
                Plan
              </TableHead>
              <TableHead className="h-10 px-4 text-[11px] font-semibold tracking-wider text-primary uppercase">
                Joined
              </TableHead>
              <TableHead className="h-10 px-4 text-[11px] font-semibold tracking-wider text-primary uppercase">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {state === "loading" ? <SkeletonRows /> : null}

            {state === "error" ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="h-56 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="size-7 text-destructive" />
                    <p className="text-sm font-medium text-foreground">
                      Couldn&apos;t load users
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Make sure the API is running at {USERS_API}.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={handleRetry}
                    >
                      <RefreshCw data-icon="inline-start" />
                      Try again
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}

            {state === "success" && users.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="h-56 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Users className="size-7 text-muted-foreground/60" />
                    <p className="text-sm font-medium text-foreground">
                      No users yet
                    </p>
                    <p className="text-xs text-muted-foreground">
                      New accounts will appear here once they sign up.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}

            {state === "success"
              ? users.map((user, index) => {
                  const id = user._id ?? user.id;
                  const isDeleting = id !== undefined && deletingId === id;

                  return (
                    <TableRow
                      key={userKey(user, index)}
                      className="border-border/50 hover:bg-muted/40"
                    >
                      <TableCell className="px-4 py-3 font-medium text-foreground">
                        {user.name?.trim() || "Unnamed user"}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-muted-foreground">
                        {user.email?.trim() || "—"}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-foreground">
                          {roleLabel(user.role)}
                          <ChevronDown
                            className="size-3 text-muted-foreground"
                            aria-hidden="true"
                          />
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-foreground">
                        {user.role?.toLowerCase() === "admin"
                          ? "—"
                          : user.premium
                            ? "Pro"
                            : "Free"}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-foreground">
                        {formatJoined(user.createdAt)}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={!id || isDeleting}
                          onClick={() => void handleRemove(user)}
                        >
                          <Trash2 data-icon="inline-start" />
                          {isDeleting ? "Removing..." : "Remove"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
