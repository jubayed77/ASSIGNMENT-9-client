import Link from "next/link";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundState() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 py-20 text-center">
      <p className="text-sm font-semibold text-slate-900 dark:text-foreground">
        Tuition not found
      </p>
      <p className="text-xs text-slate-500">
        This tuition may have been removed or the link is incorrect.
      </p>
      <Link
        href="/browse-tuitions"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}
      >
        Back to Browse
      </Link>
    </div>
  );
}

export default NotFoundState;
