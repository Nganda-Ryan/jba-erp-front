"use client";

import { Avatar } from "@/components/ui/avatar";
import { t } from "@/i18n/t";

type UserChipUser = {
  fullName: string;
};

type UserChipProps = {
  user: UserChipUser | null | undefined;
  variant?: "chip" | "name";
};

/** Display-only. Pass the name from the list/detail DTO — never fetch a user here. */
export function UserChip({ user, variant = "chip" }: UserChipProps) {
  if (!user?.fullName) {
    return (
      <span className="text-sm text-muted-foreground">
        {t("people.userChip.unavailable")}
      </span>
    );
  }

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
