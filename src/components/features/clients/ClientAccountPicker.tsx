"use client";

import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { useClient, useClientList } from "@/hooks/useClients";
import { t } from "@/i18n/t";

type ClientAccountPickerProps = {
  value: string | null;
  onChange: (clientId: string | null) => void;
  disabled?: boolean;
  placeholder?: string;
};

export function ClientAccountPicker({
  value,
  onChange,
  disabled = false,
  placeholder,
}: ClientAccountPickerProps) {
  const list = useClientList({
    page: 1,
    limit: 100,
    order: "ASC",
    orderBy: "name",
  });
  const selected = useClient(value);

  const items = list.data?.data?.items ?? [];
  const selectedClient = selected.data?.data;
  const options: Option[] = [];

  if (value && selectedClient && !items.some((client) => client.id === value)) {
    options.push({ value: selectedClient.id, label: selectedClient.name });
  }
  for (const client of items) {
    options.push({ value: client.id, label: client.name });
  }

  const listFailed = Boolean(list.data?.error) || list.isError;

  return (
    <div className="flex items-center gap-2">
      <Combobox
        className="min-w-0 flex-1"
        value={value ?? ""}
        disabled={disabled}
        isLoading={list.isPending}
        options={options}
        placeholder={placeholder ?? t("projects.form.clientPlaceholder")}
        emptyMessage={
          listFailed
            ? t("projects.form.clientListUnavailable")
            : t("projects.form.clientListEmpty")
        }
        onChange={(next) => onChange(next || null)}
      />
      {value ? (
        <Button
          type="button"
          variant="outline"
          className="size-10 shrink-0 px-0 sm:size-8"
          disabled={disabled}
          aria-label={t("projects.form.clientClear")}
          onClick={() => onChange(null)}
        >
          <Eraser className="size-4" aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}