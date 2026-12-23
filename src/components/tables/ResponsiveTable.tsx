"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import {
  Search,
  ListCollapse,
  Inbox,
  ChevronDown,
  Eraser,
} from "lucide-react";
import { cn, parseIsoDate } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { TableColumnHeader } from "@/components/tables/table-column-header";
import { TableMobileToolbar } from "@/components/tables/TableMobileToolbar";
import { TablePaginationBar } from "@/components/tables/table-pagination-bar";
import {
  TableFilterField,
  buildSelectFilterOptions,
  isDateTableFilter,
} from "@/components/tables/table-filter-field";
import { useClientTableView } from "@/components/tables/use-client-table";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TableColumnFilterPlacement = "header" | "column" | "both";

export interface TableColumn<T> {
  key: string;
  label: string;
  /** Classes appliquées au libellé de l’en-tête (ex. `text-sm`). */
  headerClassName?: string;
  /** Classes appliquées à la cellule et à l’en-tête (ex. largeur fixe avec `table-fixed`). */
  columnClassName?: string;
  render?: (value: unknown, row: T) => React.ReactNode;
  priority?: "high" | "medium" | "low";
  /** Trie serveur : `key` ou `sortKey` doit matcher `orderBy` de l’API. */
  sortable?: boolean;
  sortKey?: string;
  /** Filtre serveur : `placement` défaut `column` (icône colonne), `header`, ou `both`. */
  filter?: {
    values: { label: string; value: string }[];
    placement?: TableColumnFilterPlacement;
  };
  filterKey?: string;
}

export function tableColumnFilterPlacement<T>(
  column: TableColumn<T>,
): TableColumnFilterPlacement {
  return column.filter?.placement ?? "column";
}

function columnFilterShowsInHeader(placement: TableColumnFilterPlacement): boolean {
  return placement === "header" || placement === "both";
}

function columnFilterShowsInColumn(placement: TableColumnFilterPlacement): boolean {
  return placement === "column" || placement === "both";
}

function columnToFilterOption<T>(column: TableColumn<T>): FilterOption | null {
  if (!column.filter?.values.length) return null;
  return {
    key: column.filterKey ?? column.key,
    label: column.label,
    values: column.filter.values,
  };
}

export interface ShowMoreOption {
  label?: string;
  url: string;
}

export type FilterOption =
  | {
      key: string;
      label?: string;
      kind?: "select";
      /** Libellé de l’option « tout » (valeur vide), préfixée automatiquement. */
      allOptionLabel?: string;
      values: { label: string; value: string }[];
      /** Conteneur du filtre (barre desktop), ex. `min-w-[13rem] w-56`. */
      fieldWidthClass?: string;
    }
  | {
      key: string;
      label?: string;
      kind: "date";
    };

export interface ServerPaginationConfig {
  /** Nombre total d'items côté API */
  totalItems: number;
  /** Page courante (1-indexé) */
  currentPage: number;
  /** Nombre d'items par page */
  pageSize: number;
  /** Appelé quand l'utilisateur change de page */
  onPageChange: (page: number) => void;
  /** Appelé quand l'utilisateur change la taille de page */
  onPageSizeChange: (size: number) => void;
  /** Appelé (avec debounce) quand l'utilisateur tape dans la recherche */
  onSearchChange?: (term: string) => void;
  /** Appelé quand l'utilisateur change un filtre */
  onFilterChange?: (filters: Record<string, string>) => void;
  order?: "ASC" | "DESC";
  orderBy?: string;
  onSortChange?: (orderBy: string, order: "ASC" | "DESC") => void;
  /** Masque la barre de pagination (ex. liste non paginée avec `onFilterChange` uniquement). */
  hidePagination?: boolean;
}

/** Sélection contrôlée des lignes (clés = `keyField`). */
export interface TableSelectionConfig {
  selectedKeys: string[];
  onSelectedKeysChange: (keys: string[]) => void;
}

export function resolveTableRowKey<T extends object>(
  row: T,
  keyField: string,
  index: number,
): string {
  return (
    String((row as Record<string, unknown>)[keyField] ?? "") || `row-${index}`
  );
}

/** Contexte passé au render prop de carte mobile. */
export interface MobileCardContext<T> {
  row: T;
  index: number;
  isSelected: boolean;
  isExpanded: boolean;
  toggleSelect: (checked: boolean) => void;
  toggleExpand: (e: React.MouseEvent) => void;
}

export function TableSelectCheckbox({
  checked,
  indeterminate = false,
  onCheckedChange,
  "aria-label": ariaLabel,
  className,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onCheckedChange: (checked: boolean) => void;
  "aria-label": string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate && !checked;
    }
  }, [indeterminate, checked]);

  return (
    <input
      ref={inputRef}
      type="checkbox"
      checked={checked}
      aria-label={ariaLabel}
      className={cn(
        "size-4 shrink-0 cursor-pointer rounded border border-input bg-background accent-primary",
        className,
      )}
      onClick={(event) => event.stopPropagation()}
      onChange={(event) => onCheckedChange(event.target.checked)}
    />
  );
}

export interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  /** Omit si la liste n’est pas paginée par l’API : le tableau filtre et page en local. */
  pagination?: ServerPaginationConfig;
  /** Champs à matcher en recherche locale (ignoré si `pagination.onSearchChange` est fourni). */
  searchKey?: string | string[];
  /** Masque le champ de recherche quand la vue ne propose que des filtres serveur. */
  showSearch?: boolean;
  showMore?: ShowMoreOption;
  onRowClick?: (row: T) => void;
  locale?: "fr" | "en";
  isLoading?: boolean;
  searchPlaceholder?: string;
  filters?: FilterOption[];
  /** Contenu additionnel dans la barre de filtres (ex. DatePicker). */
  filterExtras?: React.ReactNode;
  /** `true` si un filtre hors `filters` (extras) est actif — affiche le bouton d’effacement. */
  filterExtrasActive?: boolean;
  /** Appelé avec le reset des filtres colonnes, pour vider aussi les extras (URL, dates, …). */
  onResetFilterExtras?: () => void;
  keyField?: string;
  getRowClassName?: (row: T) => string;
  expandedRowRender?: (row: T) => React.ReactNode;
  /** When set with expandedRowRender, only matching rows show a chevron / expand. */
  isRowExpandable?: (row: T) => boolean;
  /** Active la colonne de sélection (checkbox en-tête = tout / rien). */
  selection?: TableSelectionConfig;
  /** Actions affichées dans la barre d’en-tête du tableau (droite). */
  headerActions?: React.ReactNode;
  /** Délai avant `pagination.onSearchChange` (ms). Défaut 600. */
  searchDebounceMs?: number;
  /** Affiche « N résultats » dans la barre d’outils quand recherche / filtres actifs. */
  showResultCount?: boolean;
  /** Valeur initiale du champ recherche (recherche serveur). */
  initialSearch?: string;
  /** Filtres colonnes synchronisés avec l’URL ou l’état serveur (`pagination.onFilterChange`). */
  initialSelectedFilters?: Record<string, string>;
  /** Largeurs de colonnes stables (`table-fixed` + `columnClassName`). */
  fixedTableLayout?: boolean;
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

/** Mobile card tiers. Action columns are excluded and pinned top-right. */
export function groupColumnsForMobileCard<T>(columns: TableColumn<T>[]) {
  const actionCols = columns.filter(isActionsColumn);
  const contentCols = columns.filter((column) => !isActionsColumn(column));
  const highPriorityCols = contentCols.filter((column) => column.priority === "high");
  const mediumPriorityCols = contentCols.filter(
    (column) => column.priority === "medium",
  );
  const lowPriorityCols = contentCols.filter((column) => column.priority === "low");
  const unspecifiedCols = contentCols.filter((column) => !column.priority);

  const hasExplicitPriority =
    highPriorityCols.length > 0 ||
    mediumPriorityCols.length > 0 ||
    lowPriorityCols.length > 0;

  if (!hasExplicitPriority) {
    return {
      actionCols,
      contentColsCount: contentCols.length,
      highPriorityCols: contentCols,
      mediumPriorityCols: [] as TableColumn<T>[],
      lowPriorityCols: [] as TableColumn<T>[],
    };
  }

  return {
    actionCols,
    contentColsCount: contentCols.length,
    highPriorityCols,
    mediumPriorityCols: [...mediumPriorityCols, ...unspecifiedCols],
    lowPriorityCols,
  };
}

// ---------------------------------------------------------------------------
// Sous-composants mémoïsés
// ---------------------------------------------------------------------------

const SKELETON_BAR_BG =
  "rounded bg-linear-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600";

/** Largeurs cycliques : évite un damier trop régulier sans casser la stabilité du rendu. */
const SKELETON_LABEL_WIDTHS = ["w-20", "w-16", "w-24", "w-14"];
const SKELETON_VALUE_WIDTHS = ["w-28", "w-20", "w-32", "w-24"];

const SkeletonRow = React.memo(({ columnsCount }: { columnsCount: number }) => (
  <tr>
    {Array.from({ length: columnsCount }).map((_, i) => (
      <td key={i} className="p-3">
        <div
          className={cn(
            "h-4 animate-pulse",
            SKELETON_BAR_BG,
            SKELETON_VALUE_WIDTHS[i % SKELETON_VALUE_WIDTHS.length],
          )}
        />
      </td>
    ))}
  </tr>
));
SkeletonRow.displayName = "SkeletonRow";

/** Une ligne « label: valeur » du skeleton, calquée sur les lignes de la carte mobile. */
function SkeletonCardLine({
  index,
  labelHeight,
  valueHeight,
}: {
  index: number;
  labelHeight: string;
  valueHeight: string;
}) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-4">
      <div
        className={cn(
          "shrink-0",
          labelHeight,
          SKELETON_BAR_BG,
          SKELETON_LABEL_WIDTHS[index % SKELETON_LABEL_WIDTHS.length],
        )}
      />
      <div
        className={cn(
          valueHeight,
          SKELETON_BAR_BG,
          SKELETON_VALUE_WIDTHS[index % SKELETON_VALUE_WIDTHS.length],
        )}
      />
    </div>
  );
}

const SkeletonDivider = ({ className }: { className?: string }) => (
  <div
    className={cn("border-t border-gray-100 dark:border-gray-700", className)}
  />
);

interface SkeletonCardProps {
  hasSelection: boolean;
  actionCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  hasExpand: boolean;
}

const SkeletonCard = React.memo(function SkeletonCard({
  hasSelection,
  actionCount,
  highCount,
  mediumCount,
  lowCount,
  hasExpand,
}: SkeletonCardProps) {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center gap-3">
        {hasSelection ? (
          <div className="flex shrink-0 items-center self-center">
            <div className="size-4 shrink-0 rounded border border-input bg-gray-200 dark:bg-gray-700" />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          {actionCount > 0 ? (
            <div className="mb-2 flex justify-end">
              <div className="size-8 rounded-md bg-gray-200 dark:bg-gray-700" />
            </div>
          ) : null}
          {highCount > 0 ? (
            <>
              <div className="space-y-3">
                {Array.from({ length: highCount }).map((_, i) => (
                  <SkeletonCardLine
                    key={i}
                    index={i}
                    labelHeight="h-4"
                    valueHeight="h-4"
                  />
                ))}
              </div>
            </>
          ) : null}

          {mediumCount > 0 ? (
            <>
              <SkeletonDivider className="mb-3 mt-2" />
              <div className="space-y-2">
                {Array.from({ length: mediumCount }).map((_, i) => (
                  <SkeletonCardLine
                    key={i}
                    index={i + 1}
                    labelHeight="h-4"
                    valueHeight="h-4"
                  />
                ))}
              </div>
            </>
          ) : null}

          {lowCount > 0 ? (
            <>
              <SkeletonDivider className="my-3" />
              <div className="space-y-2">
                {Array.from({ length: lowCount }).map((_, i) => (
                  <SkeletonCardLine
                    key={i}
                    index={i + 2}
                    labelHeight="h-3"
                    valueHeight="h-3"
                  />
                ))}
              </div>
            </>
          ) : null}

          {hasExpand ? (
            <div className="mt-3 border-t border-gray-100 pt-2 dark:border-gray-700">
              <div className="flex items-center gap-1">
                <div className="size-3.5 rounded-full bg-gray-200 dark:bg-gray-700" />
                <div className={cn("h-3 w-24", SKELETON_BAR_BG)} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
});
SkeletonCard.displayName = "SkeletonCard";

const EmptyState = React.memo(({ locale }: { locale: "fr" | "en" }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4">
    <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-primary/15 to-primary/5 shadow-sm dark:from-primary/25 dark:to-primary/10">
      <Inbox className="size-8 text-primary" aria-hidden />
    </div>
    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
      {locale === "fr" ? "Aucune donnée disponible" : "No data available"}
    </h3>
    <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
      {locale === "fr"
        ? "Il n'y a actuellement aucune donnée à afficher dans ce tableau."
        : "There is currently no data to display in this table."}
    </p>
  </div>
));
EmptyState.displayName = "EmptyState";

const NoResultsState = React.memo(({ locale }: { locale: "fr" | "en" }) => (
  <div className="flex flex-col items-center py-12">
    <div className="w-16 h-16 bg-linear-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-2xl flex items-center justify-center mb-4">
      <Search className="w-8 h-8 text-gray-400 dark:text-gray-500" />
    </div>
    <p className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
      {locale === "fr" ? "Aucun résultat trouvé" : "No results found"}
    </p>
    <p className="text-sm text-gray-500 dark:text-gray-400">
      {locale === "fr"
        ? "Essayez de modifier votre recherche"
        : "Try adjusting your search"}
    </p>
  </div>
));
NoResultsState.displayName = "NoResultsState";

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
      <div className="flex w-full min-w-0 flex-col gap-3">
        {filters.map((filter) => (
          <TableFilterField
            key={filter.key}
            filter={filter}
            value={selectedFilters[filter.key] || ""}
            locale={locale}
            labelClassName="text-xs font-medium text-muted-foreground"
            comboboxClassName={MOBILE_FILTER_CONTROL_CLASS}
            datePickerClassName={MOBILE_FILTER_CONTROL_CLASS}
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
MobileFiltersPanel.displayName = "MobileFiltersPanel";

const DesktopFiltersRow = React.memo(
  function DesktopFiltersRow({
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
      <div className="flex flex-wrap items-end gap-3">
        {filters.map((filter) => (
          <div
            key={filter.key}
            className={cn(
              "flex min-w-[9.5rem] flex-col",
              isDateTableFilter(filter)
                ? "w-44"
                : !isDateTableFilter(filter) && filter.fieldWidthClass
                  ? filter.fieldWidthClass
                  : "w-52",
            )}
          >
            <TableFilterField
              filter={filter}
              value={selectedFilters[filter.key] || ""}
              locale={locale}
              labelClassName="text-xs"
              comboboxClassName="h-8 text-sm"
              datePickerClassName="h-8 text-sm"
              onChange={(value) => onFilterChange(filter.key, value)}
            />
          </div>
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
DesktopFiltersRow.displayName = "DesktopFiltersRow";

function DesktopFilterResetButton({
  locale,
  onReset,
}: {
  locale: "fr" | "en";
  onReset: () => void;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="h-8 shrink-0 px-2 shadow-none"
      aria-label={locale === "fr" ? "Réinitialiser les filtres" : "Reset filters"}
      onClick={onReset}
    >
      <Eraser className="h-3.5 w-3.5" aria-hidden />
    </Button>
  );
}

const SKELETON_COUNT = 10;
const SEARCH_DEBOUNCE_MS = 600;
const TABLE_ROW_HOVER_BG = "hover:bg-muted/50";

/** Mobile filter sheet: full-width controls with aligned height. */
const MOBILE_FILTER_CONTROL_CLASS =
  "h-9 w-full shadow-none text-sm font-normal";
const MOBILE_FILTER_EXTRAS_CLASS =
  "w-full min-w-0 [&>div]:flex [&>div]:w-full [&>div]:flex-col [&>div]:flex-nowrap [&>div]:items-stretch [&>div>div]:w-full [&>div>div]:min-w-0 [&>div>div]:max-w-none [&_[role=combobox]]:h-9 [&_[role=combobox]]:w-full [&_[role=combobox]]:shadow-none [&_[role=combobox]]:text-sm";

export const ResponsiveTable = <T extends object>({
  columns,
  data,
  pagination,
  searchKey,
  showSearch = true,
  showMore,
  onRowClick,
  locale = "fr",
  isLoading = false,
  searchPlaceholder,
  filters = [],
  filterExtras,
  filterExtrasActive = false,
  onResetFilterExtras,
  keyField = "id",
  getRowClassName,
  expandedRowRender,
  isRowExpandable,
  selection,
  headerActions,
  renderMobileCard,
  searchDebounceMs = SEARCH_DEBOUNCE_MS,
  showResultCount = true,
  initialSearch = "",
  initialSelectedFilters = {},
  fixedTableLayout = false,
}: DataTableProps<T>) => {
  const {
    onSearchChange,
    onFilterChange,
    order = "ASC",
    orderBy,
    onSortChange,
    hidePagination = false,
  } = pagination ?? {};

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [prevInitialSearch, setPrevInitialSearch] = useState(initialSearch);
  const [lastNotifiedSearch, setLastNotifiedSearch] = useState(initialSearch);
  if (initialSearch !== prevInitialSearch) {
    setPrevInitialSearch(initialSearch);
    setSearchInput(initialSearch);
    setLastNotifiedSearch(initialSearch);
  }
  const initialFiltersKey = JSON.stringify(initialSelectedFilters);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>(
    initialSelectedFilters,
  );
  const [prevInitialFiltersKey, setPrevInitialFiltersKey] =
    useState(initialFiltersKey);
  if (initialFiltersKey !== prevInitialFiltersKey) {
    setPrevInitialFiltersKey(initialFiltersKey);
    setSelectedFilters(initialSelectedFilters);
  }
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
  // Skip the initial value (already reflected in URL/props) to avoid a useless
  // navigation on mount and preserve pagination on deep links.
  useEffect(() => {
    if (!onSearchChangeRef.current) return;
    if (searchInput === lastNotifiedSearch) return;
    const timer = setTimeout(() => {
      setLastNotifiedSearch(searchInput);
      onSearchChangeRef.current?.(searchInput);
    }, searchDebounceMs);
    return () => clearTimeout(timer);
  }, [searchInput, lastNotifiedSearch, searchDebounceMs]);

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
  const anyColumnFilterActive = Object.values(selectedFilters).some(
    (v) => v && v !== "",
  );
  const anyFilterActive = anyColumnFilterActive || filterExtrasActive;
  const hasSearch = searchInput.trim().length > 0;
  const hasFilterExtras = Boolean(filterExtras);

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

  // Colonnes triées par priorité (vue carte mobile).
  // Les actions (clé `actions`) sont hors priorité, sur une ligne au-dessus des champs, à droite.
  const {
    actionCols,
    contentColsCount,
    highPriorityCols,
    mediumPriorityCols,
    lowPriorityCols,
  } = useMemo(() => groupColumnsForMobileCard(columns), [columns]);

  // Sans priorité déclarée, aucun groupe n'est rempli : on approxime la hauteur
  // de la carte avec toutes les colonnes de contenu.
  const skeletonHighCount =
    highPriorityCols.length ||
    (mediumPriorityCols.length || lowPriorityCols.length
      ? 0
      : contentColsCount);

  const columnFilterOptionsFromColumns = useMemo(
    () =>
      columns
        .map((column) => columnToFilterOption(column))
        .filter((option): option is FilterOption => option != null),
    [columns],
  );

  const columnFilterOptions = useMemo<FilterOption[]>(() => {
    if (filters.length === 0) return columnFilterOptionsFromColumns;
    const toolbarKeys = new Set(filters.map((filter) => filter.key));
    const columnOnly = columnFilterOptionsFromColumns.filter(
      (option) => !toolbarKeys.has(option.key),
    );
    return [...filters, ...columnOnly];
  }, [columnFilterOptionsFromColumns, filters]);

  const resolvedHeaderFilters = useMemo<FilterOption[]>(() => {
    if (filters.length > 0) return filters;
    return columns
      .filter(
        (column) =>
          column.filter?.values.length &&
          columnFilterShowsInHeader(tableColumnFilterPlacement(column)),
      )
      .map((column) => columnToFilterOption(column)!)
      .filter(Boolean);
  }, [columns, filters]);

  const mobilePanelFilters = columnFilterOptions;

  const hasFilterControls =
    mobilePanelFilters.length > 0 || hasFilterExtras;

  const keyPartsByColumn = useMemo(
    () =>
      Object.fromEntries(
        columns.map((column) => [column.key, column.key.split(".")]),
      ) as Record<string, string[]>,
    [columns],
  );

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
            className={cn("flex min-w-0 max-w-[65%] shrink justify-end", className)}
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
    const clearedFilters = Object.fromEntries(
      mobilePanelFilters.map((filter) => [filter.key, ""]),
    );
    selectedFiltersRef.current = {};
    setSelectedFilters({});
    queueMicrotask(() => {
      onFilterChangeRef.current?.(clearedFilters);
      onResetFilterExtras?.();
    });
  }, [mobilePanelFilters, onResetFilterExtras]);

  const activeFilterCount = Object.values(selectedFilters).filter(
    (v) => v && v !== "",
  ).length;

  const dateLocale = locale === "fr" ? fr : enUS;

  const showDesktopResultCount =
    showResultCount && (hasSearch || anyFilterActive);

  const hasDesktopToolbar =
    showSearch ||
    resolvedHeaderFilters.length > 0 ||
    hasFilterExtras ||
    Boolean(headerActions) ||
    showDesktopResultCount;

  const filterSummary = mobilePanelFilters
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

  const searchLabel =
    searchPlaceholder ?? (locale === "fr" ? "Rechercher..." : "Search...");

  const renderSearchBar = (className?: string) => (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        aria-label={searchLabel}
        placeholder={searchLabel}
        value={searchInput}
        onChange={(e) => handleSearchChange(e.target.value)}
        className="h-9 w-full pl-9 pr-3 text-sm font-normal md:h-8"
        disabled={isLoading}
      />
    </div>
  );

  const renderResultCount = () =>
    showDesktopResultCount ? (
      <div className="text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
        <span className="font-semibold text-gray-900 dark:text-gray-100">
          {totalItems}
        </span>{" "}
        {locale === "fr" ? "résultat" : "result"}
        {totalItems > 1 ? "s" : ""}
      </div>
    ) : null;

  const renderPaginationControls = (variant: "desktop" | "mobile") => (
    <TablePaginationBar
      variant={variant}
      locale={locale}
      totalItems={totalItems}
      currentPage={currentPage}
      pageSize={pageSize}
      isLoading={isLoading}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
    />
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="w-full min-w-0 space-y-3 md:space-y-0">
      {/* ── Barre de recherche + filtres : Mobile ── */}
      <TableMobileToolbar
        locale={locale}
        search={showSearch ? renderSearchBar() : null}
        hasFilterControls={hasFilterControls}
        filterCount={activeFilterCount}
        filterSummary={filterSummary}
        onResetFilters={anyFilterActive ? handleFiltersReset : undefined}
        resultCount={renderResultCount()}
        headerActions={headerActions}
        filterPanel={
          <>
            {mobilePanelFilters.length > 0 ? (
              <MobileFiltersPanel
                filters={mobilePanelFilters}
                selectedFilters={selectedFilters}
                locale={locale}
                onFilterChange={handleFilterChange}
              />
            ) : null}
            {hasFilterExtras ? (
              <div
                className={cn(
                  "flex w-full min-w-0 flex-col gap-3",
                  MOBILE_FILTER_EXTRAS_CLASS,
                )}
              >
                {filterExtras}
              </div>
            ) : null}
          </>
        }
      />

      {/* ── Vue carte : Mobile ── */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <SkeletonCard
              key={i}
              hasSelection={Boolean(selection)}
              actionCount={actionCols.length}
              highCount={skeletonHighCount}
              mediumCount={mediumPriorityCols.length}
              lowCount={lowPriorityCols.length}
              hasExpand={Boolean(expandedRowRender)}
            />
          ))
        ) : rows.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            {hasSearch || anyFilterActive ? (
              <div className="p-8">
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
            const rowExpandable =
              Boolean(expandedRowRender) &&
              (isRowExpandable ? isRowExpandable(row) : true);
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
                  "cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-800",
                  getRowClassName?.(row)
                )}
              >
                <div className="flex items-start gap-3">
                  {selection ? (
                    <div className="flex shrink-0 items-center self-start pt-0.5">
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
                  <div className="flex min-w-0 flex-1 flex-col">
                {actionCols.length > 0 ? (
                  <div
                    className="mb-1 flex justify-end"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {actionCols.map((col) => (
                      <div key={col.key}>{renderCellContent(row, col)}</div>
                    ))}
                  </div>
                ) : null}
                {/* High priority */}
                {highPriorityCols.length > 0 ? (
                  <div className="space-y-2">
                    {highPriorityCols.map((col) => (
                      <div
                        key={col.key}
                        className="flex min-w-0 items-start justify-between gap-4"
                      >
                        <span className="shrink-0 text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {col.label}:
                        </span>
                        {renderCardCellValue(
                          row,
                          col,
                          "text-sm font-medium text-gray-900 dark:text-gray-100",
                        )}
                      </div>
                    ))}
                  </div>
                ) : null}

                {/* Medium priority */}
                {mediumPriorityCols.length > 0 ? (
                  <>
                    {highPriorityCols.length > 0 ? (
                      <div className="mb-3 mt-2 border-t border-gray-100 dark:border-gray-700" />
                    ) : null}
                    <div className="space-y-2">
                      {mediumPriorityCols.map((col) => (
                        <div
                          key={col.key}
                          className="flex min-w-0 items-start justify-between gap-4"
                        >
                          <span className="shrink-0 text-sm font-medium text-gray-600 dark:text-gray-400">
                            {col.label}:
                          </span>
                          {renderCardCellValue(
                            row,
                            col,
                            "text-sm text-gray-800 dark:text-gray-200",
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}

                {/* Low priority */}
                {lowPriorityCols.length > 0 ? (
                  <>
                    {highPriorityCols.length > 0 || mediumPriorityCols.length > 0 ? (
                      <div className="my-3 border-t border-gray-100 dark:border-gray-700" />
                    ) : null}
                    <div className="space-y-2">
                      {lowPriorityCols.map((col) => (
                        <div
                          key={col.key}
                          className="flex min-w-0 items-start justify-between gap-4"
                        >
                          <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
                            {col.label}:
                          </span>
                          {renderCardCellValue(
                            row,
                            col,
                            "text-xs text-gray-700 dark:text-gray-300",
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}

                {/* Ligne expandable */}
                {rowExpandable && expandedRowRender ? (
                  <>
                    <div className="border-t border-gray-100 dark:border-gray-700 mt-3 pt-2">
                      <button
                        className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400"
                        onClick={(e) => toggleExpand(rKey, e)}
                      >
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200",
                            isExpanded && "rotate-180"
                          )}
                        />
                        {isExpanded
                          ? locale === "fr" ? "Masquer le détail" : "Hide details"
                          : locale === "fr" ? "Voir le détail" : "Show details"}
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-2 pt-2">{expandedRowRender(row)}</div>
                    )}
                  </>
                ) : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── Vue tableau : Desktop ── */}
      <div className="mb-0 hidden min-w-0 max-w-full rounded-xl border border-border bg-card md:block">
        {hasDesktopToolbar ? (
          <div className="flex flex-wrap items-end gap-3 border-b border-border px-3 py-2">
            {showSearch ? (
              <div className="flex min-w-[12rem] max-w-xs flex-1 flex-col gap-1">
                <Label className="text-xs font-medium text-muted-foreground">
                  {locale === "fr" ? "Recherche" : "Search"}
                </Label>
                {renderSearchBar()}
              </div>
            ) : null}
            {resolvedHeaderFilters.length > 0 ? (
              <DesktopFiltersRow
                filters={resolvedHeaderFilters}
                selectedFilters={selectedFilters}
                locale={locale}
                onFilterChange={handleFilterChange}
              />
            ) : null}
            {hasFilterExtras ? (
              <div className="flex flex-wrap items-end gap-3">{filterExtras}</div>
            ) : null}
            {anyFilterActive ? (
              <DesktopFilterResetButton
                locale={locale}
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
        ) : null}
        <div className="overflow-x-auto">
        <table
          className={cn(
            "min-w-full divide-y divide-border",
            fixedTableLayout && "w-full table-fixed",
          )}
        >
          <thead className="bg-muted/40">
            <tr>
              {selection ? (
                <th className="w-10 px-3 py-1.5 text-left align-middle">
                  <div className="flex items-center justify-center">
                    <TableSelectCheckbox
                      checked={allPageSelected}
                      indeterminate={somePageSelected && !allPageSelected}
                      aria-label={
                        locale === "fr"
                          ? "Tout sélectionner"
                          : "Select all"
                      }
                      onCheckedChange={toggleSelectAllPage}
                    />
                  </div>
                </th>
              ) : null}
              {expandedRowRender && <th className="w-8 px-2 py-1.5" />}
              {columns.map((col) => {
                const sortKey = col.sortKey ?? col.key;
                const filterKey = col.filterKey ?? col.key;
                const sortable = Boolean(col.sortable && onSortChange);
                const filterPlacement = tableColumnFilterPlacement(col);
                const showColumnFilter =
                  col.filter != null && columnFilterShowsInColumn(filterPlacement);
                return (
                  <th
                    key={col.key}
                    className={cn("px-2 py-1.5 text-left", col.columnClassName)}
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
                      labelClassName={col.headerClassName}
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

          <tbody className="divide-y divide-gray-100 dark:divide-border bg-transparent text-sm">
            {isLoading ? (
              Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                <SkeletonRow key={i} columnsCount={effectiveColumnCount} />
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={effectiveColumnCount} className="p-0 text-sm">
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
                const rowExpandable =
                  Boolean(expandedRowRender) &&
                  (isRowExpandable ? isRowExpandable(row) : true);
                const isSelected = selectedKeySet.has(rKey);
                return (
                  <React.Fragment key={rKey}>
                    <tr
                      className={cn(
                        TABLE_ROW_HOVER_BG,
                        "transition-all duration-200",
                        isExpanded && rowExpandable && "bg-blue-50/40 dark:bg-white/5",
                        getRowClassName?.(row)
                      )}
                      onClick={(e) => {
                        if (rowExpandable) toggleExpand(rKey, e);
                        onRowClick?.(row);
                      }}
                    >
                      {selection ? (
                        <td className="w-10 p-3 align-middle">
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
                        <td className="w-8 px-3 py-2 text-gray-400">
                          {rowExpandable ? (
                            <ChevronDown
                              className={cn(
                                "h-4 w-4 transition-transform duration-200",
                                isExpanded && "rotate-180"
                              )}
                            />
                          ) : null}
                        </td>
                      )}
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={cn(
                            "px-3 py-2 text-sm text-foreground",
                            col.columnClassName,
                          )}
                        >
                          {renderCellContent(row, col)}
                        </td>
                      ))}
                    </tr>

                    {rowExpandable && isExpanded && expandedRowRender ? (
                      <tr className="bg-blue-50/30 dark:bg-transparent">
                        <td
                          colSpan={effectiveColumnCount}
                          className="px-8 py-3 border-b border-blue-100 dark:border-blue-900/30"
                        >
                          {expandedRowRender(row)}
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
        </div>

        {hidePagination ? null : renderPaginationControls("desktop")}
      </div>

      {/* ── Pagination Mobile ── */}
      {hidePagination ? null : renderPaginationControls("mobile")}

      {/* ── ShowMore ── */}
      {!isLoading && showMore && (
        <div className="text-center pt-2">
          <a
            href={showMore.url}
            className="inline-flex items-center gap-2 p-4 bg-linear-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/30 dark:hover:to-indigo-900/30 text-blue-700 dark:text-blue-400 font-medium rounded-lg border border-blue-200 dark:border-blue-800 transition-all duration-200 hover:shadow-md"
          >
            {showMore.label || (locale === "fr" ? "Voir plus" : "Show more")}
            <ListCollapse size={18} />
          </a>
        </div>
      )}
    </div>
  );
};