"use client";

import { useUser } from "@/hooks/useUsers";

function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const letters = parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return letters || "?";
}

export function UserChip({ userId }: { userId: string }) {
  const { data, isPending, isError } = useUser(userId);

  if (isPending) {
    return <span className="text-sm text-muted-foreground">Chargement…</span>;
  }

  if (isError || !data) {
    return (
      <span className="text-sm text-muted-foreground">Compte indisponible</span>
    );
  }

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium"
      >
        {initials(data.fullName)}
      </span>
      <span className="truncate text-sm">{data.fullName}</span>
    </span>
  );
}
