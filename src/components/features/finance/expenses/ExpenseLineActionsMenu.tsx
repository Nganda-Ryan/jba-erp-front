"use client";

import { Check, MoreHorizontal, Pencil, Trash2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { t } from "@/i18n/t";
import type { ExpenseDto } from "@/types/dto/finance/expenses.dto";

export function ExpenseLineActionsMenu({
  line,
  onEdit,
  onAccept,
  onReturn,
  onDelete,
}: {
  line: ExpenseDto;
  onEdit: () => void;
  onAccept: () => void;
  onReturn: () => void;
  onDelete: () => void;
}) {
  const abilities = line.abilities;
  if (
    !abilities.canEdit &&
    !abilities.canAccept &&
    !abilities.canReturn &&
    !abilities.canDelete
  ) {
    return null;
  }

  return (
    <div
      className="flex justify-end"
      onClick={(event) => event.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground"
            aria-label={t("expenses.lineActionsMenu")}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <MoreHorizontal size={16} aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="min-w-44"
          onClick={(event) => event.stopPropagation()}
        >
          {abilities.canEdit ? (
            <DropdownMenuItem onSelect={onEdit}>
              <Pencil aria-hidden />
              {t("expenses.detail.edit")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canAccept ? (
            <DropdownMenuItem onSelect={onAccept}>
              <Check aria-hidden />
              {t("expenses.detail.acceptLine")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canReturn ? (
            <DropdownMenuItem onSelect={onReturn}>
              <Undo2 aria-hidden />
              {t("expenses.detail.returnLine")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canDelete ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 aria-hidden />
                {t("expenses.detail.delete")}
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
