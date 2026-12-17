"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";

import { UserChip } from "@/components/features/organization/departments/UserChip";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { Avatar } from "@/components/ui/avatar";
import { t } from "@/i18n/t";
import type { CompetencyPoleMemberDto } from "@/types/dto/organization/competency-poles.dto";

export function PoleMembersTab({
  members,
  leadName,
  isLoading,
  headerActions,
}: {
  members: CompetencyPoleMemberDto[];
  leadName: string | null;
  isLoading: boolean;
  headerActions?: ReactNode;
}) {
  const columns = useMemo<TableColumn<CompetencyPoleMemberDto>[]>(
    () => [
      {
        key: "fullName",
        label: t("org.poles.page.members.columnName"),
        priority: "high",
        render: (_value, row) => (
          <Link
            href={`/people/${row.userId}`}
            className="inline-flex min-w-0 items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
          >
            <Avatar name={row.fullName} size="sm" />
            <span className="truncate">{row.fullName}</span>
          </Link>
        ),
      },
      {
        key: "email",
        label: t("org.poles.page.members.columnEmail"),
        priority: "medium",
      },
      {
        key: "leadUserId",
        label: t("org.poles.page.members.columnLead"),
        priority: "medium",
        render: (_value, row) =>
          row.leadUserId ? (
            leadName ? (
              <UserChip user={{ fullName: leadName }} />
            ) : (
              <span className="text-muted-foreground">
                {t("people.userChip.unavailable")}
              </span>
            )
          ) : (
            <span className="text-muted-foreground">{t("org.poles.leadUnset")}</span>
          ),
      },
      {
        key: "isActive",
        label: t("org.poles.page.members.columnStatus"),
        priority: "low",
        render: (_value, row) => <AccountStatusBadge isActive={row.isActive} />,
      },
    ],
    [leadName],
  );

  return (
    <ResponsiveTable
      columns={columns}
      data={members}
      keyField="userId"
      isLoading={isLoading}
      searchPlaceholder={t("org.poles.page.members.search")}
      searchKey={["fullName", "email"]}
      headerActions={headerActions}
    />
  );
}