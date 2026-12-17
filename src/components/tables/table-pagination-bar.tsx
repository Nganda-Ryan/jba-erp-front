"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 20, 50, 100];

function PageSizeSelect({
  pageSize,
  isLoading,
  locale,
  onPageSizeChange,
  triggerClassName,
}: {
  pageSize: number;
  isLoading: boolean;
  locale: "fr" | "en";
  onPageSizeChange: (size: number) => void;
  triggerClassName?: string;
}) {
  return (
    <Select
      value={String(pageSize)}
      disabled={isLoading}
      onValueChange={(value) => onPageSizeChange(Number(value))}
    >
      <SelectTrigger
        size="sm"
        className={cn("w-16 shrink-0", triggerClassName)}
        aria-label={locale === "fr" ? "Lignes par page" : "Rows per page"}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {PAGE_SIZES.map((size) => (
          <SelectItem key={size} value={String(size)}>
            {size}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function TablePaginationBar({
  variant,
  locale = "fr",
  totalItems,
  currentPage,
  pageSize,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
}: {
  variant: "desktop" | "mobile";
  locale?: "fr" | "en";
  totalItems: number;
  currentPage: number;
  pageSize: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1);
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);
  const rangeLabel =
    totalItems === 0
      ? locale === "fr"
        ? "Aucun résultat"
        : "No results"
      : `${start}–${end} / ${totalItems}`;

  if (variant === "mobile") {
    return (
      <nav
        aria-label={locale === "fr" ? "Pagination" : "Pagination"}
        className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-2 py-1.5 md:hidden"
      >
        <Button
          size="sm"
          variant="outline"
          className="h-8 shrink-0 px-2.5"
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1 || isLoading}
        >
          {locale === "fr" ? "Préc." : "Prev"}
        </Button>
        <p className="min-w-0 flex-1 truncate text-center text-xs tabular-nums text-muted-foreground">
          {currentPage} / {totalPages}
          <span className="hidden min-[360px]:inline"> · {rangeLabel}</span>
        </p>
        <PageSizeSelect
          pageSize={pageSize}
          isLoading={isLoading}
          locale={locale}
          onPageSizeChange={onPageSizeChange}
          triggerClassName="h-8 w-[4.75rem]"
        />
        <Button
          size="sm"
          variant="outline"
          className="h-8 shrink-0 px-2.5"
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages || isLoading}
        >
          {locale === "fr" ? "Suiv." : "Next"}
        </Button>
      </nav>
    );
  }

  return (
    <nav
      aria-label={locale === "fr" ? "Pagination" : "Pagination"}
      className={cn(
        "hidden h-10 items-center justify-between gap-3 border-t border-border px-3 md:flex",
      )}
    >
      <p className="min-w-0 truncate text-xs tabular-nums text-muted-foreground">
        {rangeLabel}
      </p>
      <div className="flex shrink-0 items-center gap-1">
        <PageSizeSelect
          pageSize={pageSize}
          isLoading={isLoading}
          locale={locale}
          onPageSizeChange={onPageSizeChange}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={locale === "fr" ? "Page précédente" : "Previous page"}
          disabled={currentPage === 1 || isLoading}
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="min-w-10 text-center text-xs tabular-nums text-muted-foreground">
          {currentPage}/{totalPages}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={locale === "fr" ? "Page suivante" : "Next page"}
          disabled={currentPage === totalPages || isLoading}
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </nav>
  );
}