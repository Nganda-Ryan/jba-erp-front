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

export function OrgChartPeopleTable({
  people,
  index,
  onSelect,
}: {
  people: OrgChartPersonIndex[];
  index: Map<string, OrgChartPersonIndex>;
  onSelect: (userId: string) => void;
}) {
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
          {people.map((person) => (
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
    </div>
  );
}
