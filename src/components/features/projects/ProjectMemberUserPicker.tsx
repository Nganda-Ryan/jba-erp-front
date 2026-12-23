"use client";

import { Eraser } from "lucide-react";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { useProjectMembers } from "@/hooks/useProjects";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { compareFoldedLabels } from "@/lib/sort/folded-label";

export function ProjectMemberUserPicker({
  projectId,
  value,
  onChange,
  disabled = false,
  placeholder,
  emptyMessage,
  enabled = true,
}: {
  projectId: string;
  value: string | null;
  onChange: (userId: string | null) => void;
  disabled?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  enabled?: boolean;
}) {
  const membersQuery = useProjectMembers(projectId, enabled && projectId.length > 0);
  const members = useMemo(() => membersQuery.data?.data ?? [], [membersQuery.data?.data]);
  const selectedInMembers =
    value != null && members.some((member) => member.userId === value);
  const selectedFallback = useUser(
    value ?? "",
    value != null &&
      enabled &&
      !membersQuery.isPending &&
      !membersQuery.data?.error &&
      !selectedInMembers,
  );
  const listFailed = Boolean(membersQuery.data?.error) || membersQuery.isError;

  const options = useMemo<Option[]>(() => {
    const rows = [...members]
      .filter((member) => member.status === "ACTIVE")
      .sort((a, b) =>
      compareFoldedLabels(a.fullName ?? a.email, b.fullName ?? b.email),
    );
    const next: Option[] = rows.map((member) => ({
      value: member.userId,
      label: member.fullName ?? member.email,
      keywords: [member.email, member.fullName ?? ""],
    }));

    if (
      value &&
      !next.some((option) => option.value === value) &&
      selectedFallback.data?.data
    ) {
      const user = selectedFallback.data.data;
      next.unshift({
        value: user.userId,
        label: user.fullName,
        keywords: [user.email],
      });
    }

    return next;
  }, [members, selectedFallback.data, value]);

  const resolvedEmptyMessage = listFailed
    ? t("projects.members.loadError")
    : (emptyMessage ?? t("projects.tasks.form.assigneeMembersEmpty"));

  return (
    <div className="flex items-center gap-2">
      <Combobox
        className="min-w-0 flex-1"
        value={value ?? ""}
        disabled={disabled || !projectId}
        isLoading={membersQuery.isPending}
        options={options}
        placeholder={placeholder ?? t("projects.tasks.form.assigneePlaceholder")}
        emptyMessage={resolvedEmptyMessage}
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