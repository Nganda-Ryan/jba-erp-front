"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useUser, useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";

export function DepartmentHeadPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: string | null;
  onChange: (userId: string | null) => void;
  disabled?: boolean;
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
  const selectedUser = selected.data?.data;
  const options: Option[] = [];

  if (
    selectedUser &&
    !people.some((person) => person.userId === selectedUser.userId)
  ) {
    options.push({
      value: selectedUser.userId,
      label: selectedUser.fullName,
      keywords: [selectedUser.email],
    });
  }
  for (const person of people) {
    options.push({
      value: person.userId,
      label: person.fullName,
      keywords: [person.email],
    });
  }

  const listFailed = Boolean(list.data?.error) || list.isError;

  return (
    <div className="flex items-start gap-2">
      <Combobox
        className="min-w-0 flex-1"
        value={value ?? ""}
        disabled={disabled}
        isLoading={list.isPending}
        options={options}
        placeholder={t("org.department.headPlaceholder")}
        emptyMessage={
          listFailed
            ? t("org.department.headListUnavailable")
            : t("org.department.headListEmpty")
        }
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
          variant="ghost"
          size="icon"
          disabled={disabled}
          aria-label={t("org.department.headClear")}
          onClick={() => onChange(null)}
        >
          <Eraser size={16} aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}