import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type BreadcrumbProps = {
  title: string;
};

export function Breadcrumb({ title }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs text-indigo-500"
    >
      <Link href="/" className="hover:text-indigo-700 hover:underline">
        Home
      </Link>
      <ChevronRight className="size-3.5 text-indigo-300" aria-hidden="true" />
      <Link href="/browse-tuitions" className="hover:text-indigo-700 hover:underline">
        Browse
      </Link>
      <ChevronRight className="size-3.5 text-indigo-300" aria-hidden="true" />
      <span className="truncate text-indigo-400">{title}</span>
    </nav>
  );
}

export default Breadcrumb;
