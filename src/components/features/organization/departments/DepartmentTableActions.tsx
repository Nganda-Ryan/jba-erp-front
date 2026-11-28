"use client";

import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

export function DepartmentTableActions({
  department,
  onEdit,
  onDelete,
}: {
  department: DepartmentDto;
  onEdit: (department: DepartmentDto) => void;
  onDelete: (department: DepartmentDto) => void;
}) {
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
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
        aria-label={t("org.department.table.delete")}
        onClick={() => onDelete(department)}
      >
        <Trash2 size={16} aria-hidden />
      </Button>
    </div>
  );
}