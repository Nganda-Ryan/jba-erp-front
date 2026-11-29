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

export function UserChip({
  userId,
  variant = "chip",
}: {
  userId: string;
  variant?: "chip" | "name";
}) {
  const { data, isPending } = useUser(userId);
  const user = data?.error ? null : data?.data;

  if (isPending) {
    return <span className="text-sm text-muted-foreground">Chargement…</span>;
  }

  if (!user) {
    return (
      <span className="text-sm text-muted-foreground">Compte indisponible</span>
    );
  }

  if (variant === "name") {
    return <span className="truncate">{user.fullName}</span>;
  }

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium"
      >
        {initials(user.fullName)}
      </span>
      <span className="truncate text-sm">{user.fullName}</span>
    </span>
  );
}