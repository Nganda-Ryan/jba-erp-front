"use client";

import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { useUser, useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

function matchesRoles(user: UserResponseDto, roleCodesAny: readonly string[]) {
  if (roleCodesAny.length === 0) return true;
  if (user.roles.some((role) => roleCodesAny.includes(role))) return true;
  return user.roleAssignments.some((item) =>
    roleCodesAny.includes(item.roleCode),
  );
}

export function PersonUserPicker({
  value,
  onChange,
  excludeUserId,
  roleCodesAny = [],
  disabled = false,
  placeholder,
}: {
  value: string | null;
  onChange: (userId: string | null) => void;
  excludeUserId?: string;
  roleCodesAny?: readonly string[];
  disabled?: boolean;
  placeholder?: string;
}) {
  const list = useUserList({
    page: 1,
    limit: 100,
    order: "ASC",
    orderBy: "fullName",
    isActive: true,
  });
  const selected = useUser(value ?? "");
  const people = list.data?.data?.items ?? [];
  const filtered = people.filter(
    (person) =>
      person.userId !== excludeUserId &&
      matchesRoles(person, roleCodesAny),
  );

  const selectedUser = selected.data?.data;
  const options: Option[] = [];

  if (
    selectedUser &&
    selectedUser.userId !== excludeUserId &&
    !filtered.some((person) => person.userId === selectedUser.userId)
  ) {
    options.push({
      value: selectedUser.userId,
      label: selectedUser.fullName,
      keywords: [selectedUser.email],
    });
  }

  for (const person of filtered) {
    options.push({
      value: person.userId,
      label: person.fullName,
      keywords: [person.email],
    });
  }

  return (
    <div className="flex items-center gap-2">
      <Combobox
        className="min-w-0 flex-1"
        value={value ?? ""}
        disabled={disabled}
        isLoading={list.isPending}
        options={options}
        placeholder={placeholder ?? t("people.profile.picker.person")}
        emptyMessage={t("people.profile.picker.empty")}
        onChange={(next) => onChange(next || null)}
      />
      {value ? (
        <Button
          type="button"
          variant="outline"
          className="size-10 shrink-0 px-0 sm:size-8"
          disabled={disabled}
          aria-label={t("people.profile.picker.clear")}
          onClick={() => onChange(null)}
        >
          <Eraser className="size-4" aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}