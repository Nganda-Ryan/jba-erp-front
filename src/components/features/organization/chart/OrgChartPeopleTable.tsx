import { useState } from "react";

import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { RoleBadgeList } from "@/components/features/organization/chart/RoleBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { t } from "@/i18n/t";
import { resolvePersonName, type OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";

const TABLE_PAGE_SIZE = 100;

export function OrgChartPeopleTable({
  people,
  index,
  onSelect,
}: {
  people: OrgChartPersonIndex[];
  index: Map<string, OrgChartPersonIndex>;
  onSelect: (userId: string) => void;
}) {
  const [visibleCount, setVisibleCount] = useState(TABLE_PAGE_SIZE);
  const [prevPeople, setPrevPeople] = useState(people);
  if (people !== prevPeople) {
    setPrevPeople(people);
    setVisibleCount(TABLE_PAGE_SIZE);
  }
  const visiblePeople = people.slice(0, visibleCount);
  const remaining = people.length - visiblePeople.length;

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableCell isHeader>{t("org.chart.table.person")}</TableCell>
            <TableCell isHeader>{t("org.chart.table.roles")}</TableCell>
            <TableCell isHeader>{t("org.chart.field.department")}</TableCell>
            <TableCell isHeader>{t("org.chart.field.pole")}</TableCell>
            <TableCell isHeader>{t("org.chart.table.manager")}</TableCell>
            <TableCell isHeader>{t("org.chart.table.status")}</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visiblePeople.map((person) => (
            <TableRow key={person.userId}>
              <TableCell>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto min-h-11 px-0"
                  onClick={() => onSelect(person.userId)}
                >
                  {person.fullName}
                </Button>
              </TableCell>
              <TableCell><RoleBadgeList roles={person.roles} /></TableCell>
              <TableCell>{person.departmentName ?? t("org.chart.unassigned")}</TableCell>
              <TableCell>{person.poleName ?? t("org.chart.unassigned")}</TableCell>
              <TableCell>
                {resolvePersonName(index, person.leadUserId) ?? t("org.chart.table.noManager")}
              </TableCell>
              <TableCell><AccountStatusBadge isActive={person.isActive} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {people.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">{t("org.chart.searchEmpty")}</p>
      ) : null}
      {remaining > 0 ? (
        <div className="flex justify-center border-t border-border p-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setVisibleCount((count) => count + TABLE_PAGE_SIZE)}
          >
            {t("org.chart.table.showMore", undefined, { count: String(remaining) })}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
