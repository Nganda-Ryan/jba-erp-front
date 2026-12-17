"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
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
  excludeUserIds = [],
  roleCodesAny = [],
  disabled = false,
  placeholder,
  emptyMessage,
  roleFilterEmptyMessage,
}: {
  value: string | null;
  onChange: (userId: string | null) => void;
  excludeUserId?: string;
  excludeUserIds?: readonly string[];
  roleCodesAny?: readonly string[];
  disabled?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  roleFilterEmptyMessage?: string;
}) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const list = useUserList({
    page: 1,
    limit: 20,
    order: "ASC",
    orderBy: "fullName",
    isActive: true,
    q: debouncedSearch.trim() || undefined,
  });
  const people = list.data?.data?.items ?? [];
  const selectedInList =
    Boolean(value) && people.some((person) => person.userId === value);
  const selected = useUser(
    value ?? "",
    Boolean(value) &&
      !list.isPending &&
      !list.data?.error &&
      !selectedInList,
  );
  const excluded = new Set(
    [excludeUserId, ...excludeUserIds].filter((id): id is string => Boolean(id)),
  );
  const filtered = people.filter(
    (person) =>
      !excluded.has(person.userId) && matchesRoles(person, roleCodesAny),
  );

  const selectedUser = selected.data?.data;
  const options: Option[] = [];

  if (
    selectedUser &&
    !excluded.has(selectedUser.userId) &&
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

  const listFailed = Boolean(list.data?.error) || list.isError;
  const roleFilterActive = roleCodesAny.length > 0;
  const resolvedEmptyMessage = listFailed
    ? t("people.profile.picker.listUnavailable")
    : roleFilterActive && people.length > 0 && options.length === 0
      ? (roleFilterEmptyMessage ?? t("people.profile.picker.roleFilterEmpty"))
      : (emptyMessage ?? t("people.profile.picker.empty"));

  return (
    <div className="flex items-center gap-2">
      <Combobox
        className="min-w-0 flex-1"
        value={value ?? ""}
        disabled={disabled}
        isLoading={list.isPending}
        options={options}
        placeholder={placeholder ?? t("people.profile.picker.person")}
        emptyMessage={resolvedEmptyMessage}
        searchValue={search}
        onSearchChange={setSearch}
        onOpenChange={(next) => {
          if (!next) setSearch("");
        }}
        shouldFilter={false}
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