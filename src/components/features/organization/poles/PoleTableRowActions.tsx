"use client";

import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import type { CompetencyPoleDto } from "@/types/dto/organization/competency-poles.dto";

export function PoleTableRowActions({
  pole,
  deleteBlocked,
  onEdit,
  onDelete,
}: {
  pole: CompetencyPoleDto;
  deleteBlocked: boolean;
  onEdit: (pole: CompetencyPoleDto) => void;
  onDelete: (pole: CompetencyPoleDto) => void;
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
        aria-label={t("org.poles.detail.edit")}
        onClick={() => onEdit(pole)}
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
                aria-label={t("org.poles.detail.delete")}
                disabled
              >
                <Trash2 size={16} aria-hidden />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>{t("org.poles.detail.deleteBlocked")}</TooltipContent>
        </Tooltip>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
          aria-label={t("org.poles.detail.delete")}
          onClick={() => onDelete(pole)}
        >
          <Trash2 size={16} aria-hidden />
        </Button>
      )}
    </div>
  );
}