"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import { Search, ListCollapse, Inbox, Eraser, ChevronDown } from "lucide-react";
import { cn, parseIsoDate } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TableColumnHeader } from "@/components/tables/table-column-header";
import { TableMobileToolbar } from "@/components/tables/TableMobileToolbar";
import { TablePaginationBar } from "@/components/tables/table-pagination-bar";
import {
  TableFilterField,
  buildSelectFilterOptions,
  isDateTableFilter,
} from "@/components/tables/table-filter-field";
import type {
  FilterOption,
  MobileCardContext,
  ServerPaginationConfig,
  TableColumn,
  TableSelectionConfig,
} from "@/components/tables/ResponsiveTable";
import {
  resolveTableRowKey,
  tableColumnFilterPlacement,
  TableSelectCheckbox,
} from "@/components/tables/ResponsiveTable";
import { useClientTableView } from "@/components/tables/use-client-table";

export type { MobileCardContext };

// ---------------------------------------------------------------------------
// Types (shared with ResponsiveTable)
// ---------------------------------------------------------------------------

interface ShowMoreOption {
  label?: string;
  url: string;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  pagination?: ServerPaginationConfig;
  searchKey?: string | string[];
  showMore?: ShowMoreOption;
  onRowClick?: (row: T) => void;
  locale?: "fr" | "en";
  isLoading?: boolean;
  filters?: FilterOption[];
  keyField?: string;
  getRowClassName?: (row: T) => string;
  expandedRowRender?: (row: T) => React.ReactNode;
  selection?: TableSelectionConfig;
  /** Actions affichées dans la barre d’en-tête du tableau (droite). */
  headerActions?: React.ReactNode;
  /** Render prop optionnel pour remplacer le rendu standard de la carte sur mobile. */
  renderMobileCard?: (row: T, ctx: MobileCardContext<T>) => React.ReactNode;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getValueByPath(
  obj: object | null | undefined,
  parts: string[],
): string {
  if (obj == null) return "";
  let value: unknown = obj as Record<string, unknown>;
  
  const len = parts.length;
  for (let i = 0; i < len; i++) {
    if (value == null) return "";
    value = (value as Record<string, unknown>)[parts[i]];
  }
  
  if (value == null) return "";
  
  if (Array.isArray(value)) {
    let hasObject = false;
    const vLen = value.length;
    for (let i = 0; i < vLen; i++) {
      if (typeof value[i] === "object" && value[i] != null) {
        hasObject = true;
        break;
      }
    }

    if (!hasObject) return value.join(", ");

    const segments: string[] = [];
    for (let i = 0; i < vLen; i++) {
      const item = value[i];
      if (typeof item === "object" && item != null) {
        let str = "";
        for (const k in item) {
          if (Object.prototype.hasOwnProperty.call(item, k)) {
            str += (str ? " " : "") + String((item as Record<string, unknown>)[k]);
          }
        }
        segments.push(str);
      } else {
        segments.push(String(item));
      }
    }
    return segments.join(" | ");
  }
  
  if (typeof value === "object") {
    let str = "";
    for (const k in value) {
      if (Object.prototype.hasOwnProperty.call(value, k)) {
        str += (str ? " " : "") + String((value as Record<string, unknown>)[k]);
      }
    }
    return str;
  }

  return String(value);
}

function isActionsColumn<T>(column: TableColumn<T>): boolean {
  return column.key === "actions" || column.key === "__actions";
}

// ---------------------------------------------------------------------------
// Sous-composants mémoïsés
// ---------------------------------------------------------------------------

const SkeletonRow = React.memo(({ columnsCount }: { columnsCount: number }) => (
  <tr>
    {Array.from({ length: columnsCount }).map((_, i) => (
      <td key={i} className="px-2.5 py-1.5">
        <div className="h-3 bg-linear-to-r from-gray-100 to-gray-200 dark:from-gray-400 dark:to-gray-300 rounded animate-pulse" />
      </td>
    ))}
  </tr>
));
SkeletonRow.displayName = "CompactSkeletonRow";

const SkeletonCard = React.memo(() => (
  <div className="bg-white dark:bg-gray-800 rounded-lg p-2.5 border border-gray-100 dark:border-gray-700 animate-pulse">
    <div className="space-y-2">
      <div className="h-3.5 bg-linear-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded w-3/4" />
      <div className="h-3 bg-linear-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded w-1/2" />
      <div className="h-3 bg-linear-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded w-2/3" />
    </div>
  </div>
));
SkeletonCard.displayName = "CompactSkeletonCard";

const EmptyState = React.memo(({ locale }: { locale: "fr" | "en" }) => (
  <div className="flex flex-col items-center justify-center py-8 px-3">
    <div className="mb-3 flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-primary/15 to-primary/5 shadow-sm dark:from-primary/25 dark:to-primary/10">
      <Inbox className="size-4 text-primary" aria-hidden />
    </div>
    <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
      {locale === "fr" ? "Aucune donnée disponible" : "No data available"}
    </h3>
    <p className="max-w-xs text-center text-xs text-gray-500 dark:text-gray-400">
      {locale === "fr"
        ? "Il n'y a actuellement aucune donnée à afficher."
        : "There is currently no data to display."}
    </p>
  </div>
));
EmptyState.displayName = "CompactEmptyState";

const NoResultsState = React.memo(({ locale }: { locale: "fr" | "en" }) => (
  <div className="flex flex-col items-center py-6">
    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600">
      <Search className="h-4 w-4 text-gray-400 dark:text-gray-500" />
    </div>
    <p className="mb-0.5 text-sm font-semibold text-gray-900 dark:text-gray-100">
      {locale === "fr" ? "Aucun résultat trouvé" : "No results found"}
    </p>
    <p className="text-xs text-gray-500 dark:text-gray-400">
      {locale === "fr"
        ? "Essayez de modifier votre recherche"
        : "Try adjusting your search"}
    </p>
  </div>
));
NoResultsState.displayName = "CompactNoResultsState";

const MobileFiltersPanel = React.memo(
  function MobileFiltersPanel({
    filters,
    selectedFilters,
    locale,
    onFilterChange,
  }: {
    filters: FilterOption[];
    selectedFilters: Record<string, string>;
    locale: "fr" | "en";
    onFilterChange: (key: string, value: string) => void;
  }) {
    return (
      <div className="space-y-3">
        {filters.map((filter) => (
          <TableFilterField
            key={filter.key}
            filter={filter}
            value={selectedFilters[filter.key] || ""}
            locale={locale}
            labelClassName="text-xs text-gray-600 dark:text-gray-400"
            comboboxClassName="h-11 text-base"
            datePickerClassName="h-11 text-base"
            onChange={(value) => onFilterChange(filter.key, value)}
          />
        ))}
      </div>
    );
  },
  (prev, next) => {
    return (
      prev.locale === next.locale &&
      prev.filters === next.filters &&
      Object.keys(prev.selectedFilters).length ===
        Object.keys(next.selectedFilters).length &&
      Object.keys(prev.selectedFilters).every(
        (k) => prev.selectedFilters[k] === next.selectedFilters[k],
      )
    );
  },
);
MobileFiltersPanel.displayName = "CompactMobileFiltersPanel";

const DesktopFiltersRow = React.memo(
  function DesktopFiltersRow({
    filters,
    selectedFilters,
    locale,
    anyFilterActive,
    onFilterChange,
    onReset,
  }: {
    filters: FilterOption[];
    selectedFilters: Record<string, string>;
    locale: "fr" | "en";
    anyFilterActive: boolean;
    onFilterChange: (key: string, value: string) => void;
    onReset: () => void;
  }) {
    return (
      <div className="flex flex-1 flex-wrap items-end gap-2">
        {filters.map((filter) => (
          <div
            key={filter.key}
            className={cn(
              "flex min-w-[7.5rem] flex-col",
              isDateTableFilter(filter) ? "w-40" : "w-36",
            )}
          >
            <TableFilterField
              filter={filter}
              value={selectedFilters[filter.key] || ""}
              locale={locale}
              labelClassName="text-[11px] text-gray-600 dark:text-gray-400"
              comboboxClassName="h-8 text-xs"
              datePickerClassName="h-8 text-xs"
              onChange={(value) => onFilterChange(filter.key, value)}
            />
          </div>
        ))}
        {anyFilterActive ? (
          <Button
            type="button"
            size="sm"
            variant="neutral"
            className="h-8 px-2"
            aria-label={locale === "fr" ? "Réinitialiser les filtres" : "Reset filters"}
            onClick={onReset}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden />
          </Button>
        ) : null}
      </div>
    );
  },
  (prev, next) => {
    return (
      prev.locale === next.locale &&
      prev.filters === next.filters &&
      prev.anyFilterActive === next.anyFilterActive &&
      Object.keys(prev.selectedFilters).length ===
        Object.keys(next.selectedFilters).length &&
      Object.keys(prev.selectedFilters).every(
        (k) => prev.selectedFilters[k] === next.selectedFilters[k],
      )
    );
  },
);
DesktopFiltersRow.displayName = "CompactDesktopFiltersRow";

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

const SKELETON_COUNT = 5;
const SEARCH_DEBOUNCE_MS = 600;
const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];
/** Fond en-tête : dégradé en clair ; en dark, même fond que le body + légère teinte blanche */
const TABLE_ROW_HOVER_BG = "hover:bg-muted/50";

export const CompactResponsiveTable = <T extends object>({
  columns,
  data,
  pagination,
  searchKey,
  showMore,
  onRowClick,
  locale = "fr",
  isLoading = false,
  filters = [],
  keyField = "id",
  getRowClassName,
  expandedRowRender,
  selection,
  headerActions,
  renderMobileCard,
}: DataTableProps<T>) => {
  const {
    onSearchChange,
    onFilterChange,
    order = "ASC",
    orderBy,
    onSortChange,
  } = pagination ?? {};

  const [searchInput, setSearchInput] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  const {
    rows,
    totalItems,
    currentPage,
    pageSize,
    onPageChange,
    onPageSizeChange,
  } = useClientTableView({
    data,
    searchKey,
    searchTerm: searchInput,
    selectedFilters,
    pagination,
  });

  // Ref stable pour le callback de recherche (évite de relancer le debounce si la ref change)
  const onSearchChangeRef = useRef(onSearchChange);
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  const onFilterChangeRef = useRef(onFilterChange);
  useEffect(() => {
    onFilterChangeRef.current = onFilterChange;
  }, [onFilterChange]);

  const selectedFiltersRef = useRef(selectedFilters);
  useEffect(() => {
    selectedFiltersRef.current = selectedFilters;
  }, [selectedFilters]);

  // Debounce recherche → callback parent
  useEffect(() => {
    if (!onSearchChangeRef.current) return;
    const timer = setTimeout(() => {
      onSearchChangeRef.current?.(searchInput);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // --- Dérivés pagination ---
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  const toggleExpand = useCallback((key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const effectiveColumnCount =
    columns.length +
    (expandedRowRender ? 1 : 0) +
    (selection ? 1 : 0);
  const anyFilterActive = Object.values(selectedFilters).some((v) => v && v !== "");
  const hasSearch = searchInput.trim().length > 0;

  const pageRowKeys = useMemo(
    () => rows.map((row, index) => resolveTableRowKey(row, keyField, index)),
    [rows, keyField],
  );

  const selectedKeySet = useMemo(
    () => new Set(selection?.selectedKeys ?? []),
    [selection?.selectedKeys],
  );

  const allPageSelected =
    Boolean(selection) &&
    pageRowKeys.length > 0 &&
    pageRowKeys.every((key) => selectedKeySet.has(key));

  const somePageSelected =
    Boolean(selection) &&
    pageRowKeys.some((key) => selectedKeySet.has(key));

  const toggleSelectAllPage = useCallback(
    (checked: boolean) => {
      if (!selection) return;
      const next = new Set(selection.selectedKeys);
      for (const key of pageRowKeys) {
        if (checked) next.add(key);
        else next.delete(key);
      }
      selection.onSelectedKeysChange(Array.from(next));
    },
    [pageRowKeys, selection],
  );

  const toggleSelectRow = useCallback(
    (key: string, checked: boolean) => {
      if (!selection) return;
      const next = new Set(selection.selectedKeys);
      if (checked) next.add(key);
      else next.delete(key);
      selection.onSelectedKeysChange(Array.from(next));
    },
    [selection],
  );

  const { actionCols, highPriorityCols, mediumPriorityCols, lowPriorityCols } =
    useMemo(() => {
      const actionCols = columns.filter(isActionsColumn);
      const contentCols = columns.filter((c) => !isActionsColumn(c));
      return {
        actionCols,
        highPriorityCols: contentCols.filter((c) => c.priority === "high"),
        mediumPriorityCols: contentCols.filter((c) => c.priority === "medium"),
        lowPriorityCols: contentCols.filter((c) => c.priority === "low"),
      };
    }, [columns]);

  const keyPartsByColumn = useMemo(
    () =>
      Object.fromEntries(
        columns.map((column) => [column.key, column.key.split(".")]),
      ) as Record<string, string[]>,
    [columns],
  );

  const pageNumbers = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages]);

  const renderCellContent = useCallback(
    (row: T, col: TableColumn<T>) => {
      const rawValue = getValueByPath(
        row as object,
        keyPartsByColumn[col.key] ?? [col.key],
      );

      if (col.render) {
        return col.render(rawValue, row);
      }

      return rawValue;
    },
    [keyPartsByColumn],
  );

  const renderCardCellValue = useCallback(
    (row: T, col: TableColumn<T>, className: string) => {
      const content = renderCellContent(row, col);
      if (col.render) {
        return (
          <div
            className={cn("flex max-w-[65%] shrink-0 justify-end", className)}
            onClick={(event) => event.stopPropagation()}
          >
            {content}
          </div>
        );
      }
      return (
        <span
          className={cn(
            "min-w-0 max-w-[65%] overflow-hidden text-ellipsis whitespace-nowrap text-right",
            className,
          )}
        >
          {content}
        </span>
      );
    },
    [renderCellContent],
  );

  // --- Handlers ---
  const handleSearchChange = (term: string) => {
    setSearchInput(term);
  };

  const handleFilterChange = useCallback((key: string, value: string) => {
    const updated = { ...selectedFiltersRef.current, [key]: value };
    selectedFiltersRef.current = updated;
    setSelectedFilters(updated);
    // Defer parent update: Combobox/cmdk may invoke onChange during render.
    queueMicrotask(() => {
      onFilterChangeRef.current?.(updated);
    });
  }, []);

  const handleFiltersReset = useCallback(() => {
    selectedFiltersRef.current = {};
    setSelectedFilters({});
    queueMicrotask(() => {
      onFilterChangeRef.current?.({});
    });
  }, []);

  const activeFilterCount = Object.values(selectedFilters).filter(
    (v) => v && v !== "",
  ).length;

  const dateLocale = locale === "fr" ? fr : enUS;

  const filterSummary = filters
    .map((filter) => {
      const value = selectedFilters[filter.key];
      if (!value) return null;
      if (isDateTableFilter(filter)) {
        const date = parseIsoDate(value);
        return date ? format(date, "P", { locale: dateLocale }) : value;
      }
      return (
        buildSelectFilterOptions(filter, locale).find(
          (option) => option.value === value,
        )?.label ?? value
      );
    })
    .filter(Boolean)
    .join(" · ");

  // ---------------------------------------------------------------------------
  // Render helpers partagés
  // ---------------------------------------------------------------------------

  const renderSearchBar = (className?: string) => (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
      <Input
        placeholder={locale === "fr" ? "Rechercher..." : "Search..."}
        value={searchInput}
        onChange={(e) => handleSearchChange(e.target.value)}
        className="h-11 w-full pl-8 pr-3 text-base font-normal md:h-8 md:text-xs"
        disabled={isLoading}
      />
    </div>
  );

  const renderResultCount = () =>
    (hasSearch || anyFilterActive) ? (
      <div className="whitespace-nowrap text-[11px] text-gray-600 dark:text-gray-400">
        <span className="font-semibold text-gray-900 dark:text-gray-100">
          {totalItems}
        </span>{" "}
        {locale === "fr" ? "résultat" : "result"}
        {totalItems !== 1 ? "s" : ""}
      </div>
    ) : null;

  const renderPaginationControls = (variant: "desktop" | "mobile") => {
    if (variant === "desktop") {
      return (
        <TablePaginationBar
          variant="desktop"
          locale={locale}
          totalItems={totalItems}
          currentPage={currentPage}
          pageSize={pageSize}
          isLoading={isLoading}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      );
    }

    return (
      <div className="rounded-lg border border-gray-100 bg-white px-2.5 py-2 dark:border-gray-700 dark:bg-gray-800 md:hidden">
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1 || isLoading}
            className="h-11 shrink-0 rounded-md px-2.5 text-xs disabled:opacity-40"
          >
            {locale === "fr" ? "Préc." : "Prev"}
          </Button>

          <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
            <select
              id="compact-mobile-page-select"
              aria-label={locale === "fr" ? "Page" : "Page"}
              value={currentPage}
              onChange={(e) => onPageChange(Number(e.target.value))}
              disabled={isLoading}
              className="h-11 min-w-11 max-w-14 rounded-md border border-gray-200 bg-white px-1.5 text-xs font-medium tabular-nums dark:border-gray-600 dark:bg-gray-900"
            >
              {pageNumbers.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              / {totalPages}
            </span>
            <span className="hidden min-[360px]:inline truncate text-xs tabular-nums text-muted-foreground">
              · {startIndex + 1}–{Math.min(endIndex, totalItems)}/{totalItems}
            </span>
          </div>

          <select
            aria-label={locale === "fr" ? "Par page" : "Per page"}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            disabled={isLoading}
            className="h-11 w-12 shrink-0 rounded-md border border-gray-200 bg-white px-1 text-xs font-medium tabular-nums dark:border-gray-600 dark:bg-gray-900"
          >
            {DEFAULT_PAGE_SIZES.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>

          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage === totalPages || isLoading}
            className="h-11 shrink-0 rounded-md px-2.5 text-xs disabled:opacity-40"
          >
            {locale === "fr" ? "Suiv." : "Next"}
          </Button>
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="w-full min-w-0 space-y-2">
      <TableMobileToolbar
        locale={locale}
        search={renderSearchBar()}
        hasFilterControls={filters.length > 0}
        filterCount={activeFilterCount}
        filterSummary={filterSummary}
        onResetFilters={anyFilterActive ? handleFiltersReset : undefined}
        resultCount={renderResultCount()}
        headerActions={headerActions}
        filterPanel={
          filters.length > 0 ? (
            <MobileFiltersPanel
              filters={filters}
              selectedFilters={selectedFilters}
              locale={locale}
              onFilterChange={handleFilterChange}
            />
          ) : null
        }
      />

      {/* ── Vue carte : Mobile ── */}
      <div className="space-y-2 md:hidden">
        {isLoading ? (
          Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <SkeletonCard key={i} />
          ))
        ) : rows.length === 0 ? (
          <div className="rounded-lg border border-gray-100 bg-white dark:border-gray-700 dark:bg-gray-800">
            {hasSearch || anyFilterActive ? (
              <div className="p-4">
                <NoResultsState locale={locale} />
              </div>
            ) : (
              <EmptyState locale={locale} />
            )}
          </div>
        ) : (
          rows.map((row, index) => {
            const rKey = resolveTableRowKey(row, keyField, index);
            const isExpanded = expandedKeys.has(rKey);
            const isSelected = selectedKeySet.has(rKey);

            if (renderMobileCard) {
              return (
                <React.Fragment key={rKey}>
                  {renderMobileCard(row, {
                    row,
                    index,
                    isSelected,
                    isExpanded,
                    toggleSelect: (checked) => toggleSelectRow(rKey, checked),
                    toggleExpand: (e) => toggleExpand(rKey, e),
                  })}
                </React.Fragment>
              );
            }

            return (
              <div
                key={rKey}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "cursor-pointer overflow-visible rounded-lg border border-gray-200 bg-white px-2.5 py-2 transition-colors hover:border-blue-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-800",
                  getRowClassName?.(row)
                )}
              >
                <div className="flex items-center gap-2">
                  {selection ? (
                    <div className="flex shrink-0 items-center self-center">
                      <TableSelectCheckbox
                        checked={isSelected}
                        aria-label={
                          locale === "fr"
                            ? "Sélectionner la ligne"
                            : "Select row"
                        }
                        onCheckedChange={(checked) =>
                          toggleSelectRow(rKey, checked)
                        }
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                {/* High priority */}
                <div className="space-y-1.5">
                  {highPriorityCols.map((col) => (
                    <div key={col.key} className="flex min-w-0 items-start justify-between gap-2">
                      <span className="shrink-0 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {col.label}:
                      </span>
                      {renderCardCellValue(
                        row,
                        col,
                        "text-xs font-medium text-gray-900 dark:text-gray-100",
                      )}
                    </div>
                  ))}
                </div>

                {/* Medium priority */}
                {mediumPriorityCols.length > 0 && (
                  <>
                    <div className="mb-1.5 mt-1.5 border-t border-gray-100 dark:border-gray-700" />
                    <div className="space-y-1">
                      {mediumPriorityCols.map((col) => (
                        <div key={col.key} className="flex min-w-0 items-start justify-between gap-2">
                          <span className="shrink-0 text-sm font-medium text-gray-600 dark:text-gray-400">
                            {col.label}:
                          </span>
                          {renderCardCellValue(
                            row,
                            col,
                            "text-xs text-gray-800 dark:text-gray-200",
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Low priority */}
                {lowPriorityCols.length > 0 && (
                  <>
                    <div className="my-1.5 border-t border-gray-100 dark:border-gray-700" />
                    <div className="space-y-1">
                      {lowPriorityCols.map((col) => (
                        <div key={col.key} className="flex min-w-0 items-start justify-between gap-2">
                          <span className="shrink-0 text-sm text-gray-500 dark:text-gray-400">
                            {col.label}:
                          </span>
                          {renderCardCellValue(
                            row,
                            col,
                            "text-[11px] text-gray-700 dark:text-gray-300",
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Ligne expandable */}
                {expandedRowRender && (
                  <>
                    <div className="mt-1.5 border-t border-gray-100 pt-1.5 dark:border-gray-700">
                      <button
                        className="flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400"
                        onClick={(e) => toggleExpand(rKey, e)}
                      >
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 transition-transform duration-200",
                            isExpanded && "rotate-180"
                          )}
                        />
                        {isExpanded
                          ? locale === "fr" ? "Masquer le détail" : "Hide details"
                          : locale === "fr" ? "Voir le détail" : "Show details"}
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-1.5 pt-1.5">{expandedRowRender(row)}</div>
                    )}
                  </>
                )}

                {actionCols.length > 0 ? (
                  <div
                    className="mt-1.5 flex justify-end border-t border-gray-100 pt-1.5 dark:border-gray-700"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {actionCols.map((col) => (
                      <div key={col.key} className="flex min-w-0 justify-end">
                        {renderCellContent(row, col)}
                      </div>
                    ))}
                  </div>
                ) : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── Vue tableau : Desktop ── */}
      <div className="hidden min-w-0 max-w-full rounded-lg border border-border bg-card md:block">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-2.5 py-1.5">
          <div className="max-w-xs min-w-0 flex-1">{renderSearchBar()}</div>
          {filters.length > 0 ? (
            <DesktopFiltersRow
              filters={filters}
              selectedFilters={selectedFilters}
              locale={locale}
              anyFilterActive={anyFilterActive}
              onFilterChange={handleFilterChange}
              onReset={handleFiltersReset}
            />
          ) : null}
          {renderResultCount()}
          {headerActions ? (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {headerActions}
            </div>
          ) : null}
        </div>
        <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted/40">
            <tr>
              {selection ? (
                <th className="w-8 px-1.5 py-1 align-middle">
                  <div className="flex items-center justify-center">
                    <TableSelectCheckbox
                      checked={allPageSelected}
                      indeterminate={somePageSelected && !allPageSelected}
                      aria-label={
                        locale === "fr" ? "Tout sélectionner" : "Select all"
                      }
                      onCheckedChange={toggleSelectAllPage}
                    />
                  </div>
                </th>
              ) : null}
              {expandedRowRender && <th className="w-6 px-1.5 py-1" />}
              {columns.map((col) => {
                const sortKey = col.sortKey ?? col.key;
                const filterKey = col.filterKey ?? col.key;
                const sortable = Boolean(col.sortable && onSortChange);
                const filterPlacement = tableColumnFilterPlacement(col);
                const showColumnFilter =
                  col.filter != null &&
                  (filterPlacement === "column" || filterPlacement === "both");
                return (
                  <th
                    key={col.key}
                    className="px-1.5 py-1 text-left"
                    aria-sort={
                      sortable && orderBy === sortKey
                        ? order === "ASC"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    <TableColumnHeader
                      label={col.label}
                      locale={locale}
                      sortable={sortable}
                      sortActive={orderBy === sortKey}
                      sortOrder={order}
                      onSort={
                        sortable
                          ? () =>
                              onSortChange?.(
                                sortKey,
                                orderBy === sortKey && order === "ASC"
                                  ? "DESC"
                                  : "ASC",
                              )
                          : undefined
                      }
                      filterValues={showColumnFilter ? col.filter?.values : undefined}
                      filterValue={selectedFilters[filterKey] ?? ""}
                      onFilterChange={
                        showColumnFilter
                          ? (value) => handleFilterChange(filterKey, value)
                          : undefined
                      }
                    />
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 bg-transparent text-xs dark:divide-border">
            {isLoading ? (
              Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                <SkeletonRow key={i} columnsCount={effectiveColumnCount} />
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={effectiveColumnCount} className="p-0 text-xs">
                  {hasSearch || anyFilterActive ? (
                    <NoResultsState locale={locale} />
                  ) : (
                    <EmptyState locale={locale} />
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => {
                const rKey = resolveTableRowKey(row, keyField, index);
                const isExpanded = expandedKeys.has(rKey);
                const isSelected = selectedKeySet.has(rKey);
                return (
                  <React.Fragment key={rKey}>
                    <tr
                      className={cn(
                        TABLE_ROW_HOVER_BG,
                        "transition-colors duration-150",
                        isExpanded && "bg-blue-50/40 dark:bg-white/5",
                        getRowClassName?.(row)
                      )}
                      onClick={(e) => {
                        if (expandedRowRender) toggleExpand(rKey, e);
                        onRowClick?.(row);
                      }}
                    >
                      {selection ? (
                        <td className="w-8 px-1.5 py-1 align-middle">
                          <div className="flex items-center justify-center">
                            <TableSelectCheckbox
                              checked={isSelected}
                              aria-label={
                                locale === "fr"
                                  ? "Sélectionner la ligne"
                                  : "Select row"
                              }
                              onCheckedChange={(checked) =>
                                toggleSelectRow(rKey, checked)
                              }
                            />
                          </div>
                        </td>
                      ) : null}
                      {expandedRowRender && (
                        <td className="w-6 px-1.5 py-1 text-gray-400">
                          <ChevronDown
                            className={cn(
                              "h-3.5 w-3.5 transition-transform duration-200",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </td>
                      )}
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className="px-2.5 py-1.5 text-gray-800 dark:text-gray-200"
                        >
                          {renderCellContent(row, col)}
                        </td>
                      ))}
                    </tr>

                    {expandedRowRender && isExpanded && (
                      <tr className="bg-blue-50/30 dark:bg-transparent">
                        <td
                          colSpan={effectiveColumnCount}
                          className="border-b border-blue-100 px-3 py-2 dark:border-blue-900/30"
                        >
                          {expandedRowRender(row)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
        </div>

        {renderPaginationControls("desktop")}
      </div>

      {/* ── Pagination Mobile ── */}
      {renderPaginationControls("mobile")}

      {/* ── ShowMore ── */}
      {!isLoading && showMore && (
        <div className="pt-1 text-center">
          <a
            href={showMore.url}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-linear-to-r from-blue-50 to-indigo-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:from-blue-100 hover:to-indigo-100 dark:border-blue-800 dark:from-blue-900/20 dark:to-indigo-900/20 dark:text-blue-400 dark:hover:from-blue-900/30 dark:hover:to-indigo-900/30"
          >
            {showMore.label || (locale === "fr" ? "Voir plus" : "Show more")}
            <ListCollapse size={14} />
          </a>
        </div>
      )}
    </div>
  );
};