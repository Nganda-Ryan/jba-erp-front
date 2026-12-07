"use client";

import { useUser } from "@/hooks/useUsers";

type UserChipUser = {
  fullName: string;
};

function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const letters = parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return letters || "?";
}

function UserChipLabel({
  user,
  variant,
}: {
  user: UserChipUser;
  variant: "chip" | "name";
}) {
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

type UserChipProps = {
  variant?: "chip" | "name";
} & (
  | { user: UserChipUser; userId?: never }
  | { userId: string; user?: never }
);

export function UserChip({ user, userId, variant = "chip" }: UserChipProps) {
  const fetched = useUser(userId ?? "", !user && Boolean(userId));
  const resolved = user ?? (fetched.data?.error ? null : fetched.data?.data);

  if (!user && fetched.isPending) {
    return <span className="text-sm text-muted-foreground">Chargement…</span>;
  }

  if (!resolved) {
    return (
      <span className="text-sm text-muted-foreground">Compte indisponible</span>
    );
  }

  return <UserChipLabel user={resolved} variant={variant} />;
}
