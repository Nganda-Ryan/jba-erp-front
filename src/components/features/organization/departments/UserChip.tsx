"use client";

import { Avatar } from "@/components/ui/avatar";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";

type UserChipUser = {
  fullName: string;
};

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
      <Avatar name={user.fullName} size="sm" />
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
    return (
      <span className="text-sm text-muted-foreground">{t("people.userChip.loading")}</span>
    );
  }

  if (!resolved) {
    return (
      <span className="text-sm text-muted-foreground">
        {t("people.userChip.unavailable")}
      </span>
    );
  }

  return <UserChipLabel user={resolved} variant={variant} />;
}
