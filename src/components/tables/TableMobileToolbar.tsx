"use client";

import { useState, type ReactNode } from "react";
import { ListFilter, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function TableMobileToolbar({
  locale = "fr",
  search,
  hasFilterControls,
  filterCount,
  filterSummary,
  filterPanel,
  headerActions,
  onResetFilters,
  resultCount,
}: {
  locale?: "fr" | "en";
  search: ReactNode;
  hasFilterControls: boolean;
  filterCount: number;
  filterSummary?: string;
  filterPanel?: ReactNode;
  headerActions?: ReactNode;
  onResetFilters?: () => void;
  resultCount?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const isFr = locale === "fr";
  const hasFilters = filterCount > 0;

  return (
    <div className="md:hidden">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{search}</div>

        {hasFilterControls ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="relative size-11 shrink-0"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-label={
              hasFilters
                ? isFr
                  ? `Filtres, ${filterCount} actifs`
                  : `Filters, ${filterCount} active`
                : isFr
                  ? "Filtres"
                  : "Filters"
            }
          >
            <ListFilter className="size-4" aria-hidden />
            {hasFilters ? (
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold leading-none text-primary-foreground">
                {filterCount}
              </span>
            ) : null}
          </Button>
        ) : null}

        {hasFilters && onResetFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 shrink-0"
            onClick={onResetFilters}
            aria-label={isFr ? "Réinitialiser les filtres" : "Reset filters"}
          >
            <X className="size-4" />
          </Button>
        ) : null}

        {headerActions ? (
          <div
            className={cn(
              "flex max-w-[42%] shrink-0 items-center justify-end gap-1 overflow-x-auto",
              "[&_button]:h-11 [&_button]:shrink-0 [&_button]:px-3 [&_button]:text-sm",
            )}
          >
            {headerActions}
          </div>
        ) : null}
      </div>

      {filterSummary || resultCount ? (
        <div className="mt-1.5 flex min-h-4 items-center justify-between gap-2 px-0.5 text-xs text-muted-foreground">
          <span className="min-w-0 truncate">
            {filterSummary}
          </span>
          {resultCount}
        </div>
      ) : null}

      {hasFilterControls ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            className="max-h-[85dvh] gap-0 rounded-t-2xl pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          >
            <SheetHeader className="border-b border-border pb-3">
              <SheetTitle>{isFr ? "Filtres" : "Filters"}</SheetTitle>
              <SheetDescription>
                {isFr
                  ? "La liste se met à jour dès que vous choisissez un filtre."
                  : "The list updates as soon as you choose a filter."}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-3 overflow-y-auto px-4 py-3">
              {filterPanel}
            </div>
            <SheetFooter className="border-t border-border">
              {hasFilters && onResetFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11"
                  onClick={onResetFilters}
                >
                  {isFr ? "Tout effacer" : "Clear all"}
                </Button>
              ) : null}
              <Button
                type="button"
                className="min-h-11 w-full"
                onClick={() => setOpen(false)}
              >
                {isFr ? "Afficher" : "Show results"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ) : null}
    </div>
  );
}
