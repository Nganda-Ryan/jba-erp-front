"use client";

import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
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
  const list = useUserList({
    page: 1,
    limit: 100,
    order: "ASC",
    orderBy: "fullName",
    isActive: true,
  });
  const selected = useUser(value ?? "");
  const people = list.data?.data?.items ?? [];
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