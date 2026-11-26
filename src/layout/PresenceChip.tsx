"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";

export default function PresenceChip() {
  return (
    <Link
      href="/presence"
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full bg-amber-50 px-3 text-sm text-amber-950",
        "ring-1 ring-amber-200/80 hover:bg-amber-100",
        "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        "dark:bg-amber-950/50 dark:text-amber-100 dark:ring-amber-800",
      )}
      aria-label="Présence du jour : à déclarer. Ouvrir le registre."
    >
      <span
        className="size-2 shrink-0 rounded-full bg-amber-500"
        aria-hidden
      />
      <span className="whitespace-nowrap">À déclarer</span>
    </Link>
  );
}
