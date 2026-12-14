"use client";

import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

function polesDeleteBlockedHint(count: number): string {
  if (count <= 1) return t("org.poles.hint.one");
  return t("org.poles.hint.many", undefined, { count });
}

export function DepartmentTableActions({
  department,
  poleCount,
  onEdit,
  onDelete,
}: {
  department: DepartmentDto;
  poleCount: number | null;
  onEdit: (department: DepartmentDto) => void;
  onDelete: (department: DepartmentDto) => void;
}) {
  const blocked = poleCount !== null && poleCount > 0;

  return (
    <div
      className="flex justify-end gap-0.5"
      onClick={(event) => event.stopPropagation()}
    >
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
      {blocked ? (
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
          disabled={poleCount === null}
          onClick={() => onDelete(department)}
        >
          <Trash2 size={16} aria-hidden />
        </Button>
      )}
    </div>
  );
}