"use client";

import { Pencil, Trash2 } from "lucide-react";

import { CanCatalog } from "@/components/auth/CanCatalog";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { useDepartment } from "@/hooks/useDepartments";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

function polesDeleteBlockedHint(count: number): string {
  if (count <= 1) return t("org.poles.hint.one");
  return t("org.poles.hint.many", undefined, { count });
}

export function OrganizationDepartmentHeaderTitle({
  departmentId,
}: {
  departmentId: string;
}) {
  const departmentQuery = useDepartment(departmentId);
  const detail = departmentQuery.data?.data;

  if (departmentQuery.isPending) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-28" />
      </span>
    );
  }

  return (
    <>
      {detail?.name ?? t("org.department.detail.selectedFallback")}{" "}
      <span className="font-normal text-muted-foreground">
        ({detail?.head?.fullName ?? t("org.department.detail.headUnset")})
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
  const departmentQuery = useDepartment(department.id);
  const detailFailed = Boolean(departmentQuery.data?.error) || departmentQuery.isError;
  const poleCount =
    detailFailed || !departmentQuery.data?.data ? 0 : departmentQuery.data.data.poles.length;
  const polesReady = !departmentQuery.isPending && !detailFailed;
  const deleteBlocked = polesReady && poleCount > 0;

  return (
    <div className="flex items-center gap-1">
      <CanCatalog permission={CATALOG_PERMISSION.departmentsWrite}>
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
      </CanCatalog>
      <CanCatalog permission={CATALOG_PERMISSION.polesWrite}>
        <Button type="button" size="sm" onClick={onCreatePole}>
          {t("org.poles.new")}
        </Button>
      </CanCatalog>
    </div>
  );
}
