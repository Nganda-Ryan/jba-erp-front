"use client";

import { Pencil, Trash2 } from "lucide-react";

import { Can } from "@/components/auth/Can";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { t } from "@/i18n/t";
import { DEPARTMENT_WRITE_ROLES, POLE_WRITE_ROLES } from "@/lib/rbac/roles";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

function polesDeleteBlockedHint(count: number): string {
  if (count <= 1) return t("org.poles.hint.one");
  return t("org.poles.hint.many", undefined, { count });
}

export function OrganizationDepartmentHeaderTitle({
  department,
}: {
  department: DepartmentDto;
}) {
  return (
    <>
      {department.name}{" "}
      <span className="font-normal text-muted-foreground">
        ({department.headUserId ? <UserChip userId={department.headUserId} variant="name" /> : t("org.department.detail.headUnset")})
      </span>
    </>
  );
}

export function OrganizationDepartmentHeaderActions({
  department,
  onEdit,
  onDelete,
  onCreatePole,
}: {
  department: DepartmentDto;
  onEdit: (department: DepartmentDto) => void;
  onDelete: (department: DepartmentDto) => void;
  onCreatePole: () => void;
}) {
  const polesQuery = useCompetencyPoleList({ departmentId: department.id });
  const polesFailed = Boolean(polesQuery.data?.error) || polesQuery.isError;
  const poleCount =
    polesFailed || !polesQuery.data?.data ? 0 : polesQuery.data.data.length;
  const polesReady = !polesQuery.isPending && !polesFailed;
  const deleteBlocked = polesReady && poleCount > 0;

  return (
    <div className="flex items-center gap-1">
      <Can rolesAny={DEPARTMENT_WRITE_ROLES}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground hover:text-foreground"
          aria-label={t("org.department.table.edit")}
          onClick={() => onEdit(department)}
        >
          <Pencil size={16} aria-hidden />
        </Button>
        {deleteBlocked ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label={t("org.department.table.delete")}
                  disabled
                >
                  <Trash2 size={16} aria-hidden />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>{polesDeleteBlockedHint(poleCount)}</TooltipContent>
          </Tooltip>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label={t("org.department.table.delete")}
            disabled={!polesReady}
            onClick={() => onDelete(department)}
          >
            <Trash2 size={16} aria-hidden />
          </Button>
        )}
      </Can>
      <Can rolesAny={POLE_WRITE_ROLES}>
        <Button type="button" size="sm" onClick={onCreatePole}>
          {t("org.poles.new")}
        </Button>
      </Can>
    </div>
  );
}
