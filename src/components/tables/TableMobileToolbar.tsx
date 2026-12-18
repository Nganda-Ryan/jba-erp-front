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
            className="relative size-9 shrink-0"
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
            className="size-9 shrink-0"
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
              "[&_button]:h-9 [&_button]:shrink-0 [&_button]:px-2.5 [&_button]:text-sm",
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
            overlayClassName="z-[80]"
            className="z-80 max-h-[85dvh] gap-0 rounded-t-2xl pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            onInteractOutside={(event) => {
              const target = event.target as HTMLElement | null;
              if (target?.closest('[data-slot="popover-content"]')) {
                event.preventDefault();
              }
            }}
          >
            <SheetHeader className="items-center border-b border-border px-12 pb-3 pt-2 text-center">
              <SheetTitle className="w-full text-center">
                {isFr ? "Filtres" : "Filters"}
              </SheetTitle>
              <SheetDescription className="w-full text-center text-balance">
                {isFr
                  ? "Selectionner un element pour filtrer la liste"
                  : "Select an element to filter the list."}
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 w-full flex-col gap-3 overflow-y-auto px-4 py-3">
              {filterPanel}
            </div>
            <SheetFooter className="flex-row gap-2 border-t border-border">
              {onResetFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 min-w-0 flex-1 shadow-none"
                  disabled={!hasFilters}
                  onClick={onResetFilters}
                >
                  {isFr ? "Tout effacer" : "Clear all"}
                </Button>
              ) : null}
              <Button
                type="button"
                className="h-9 min-w-0 flex-1"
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
