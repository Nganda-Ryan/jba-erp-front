"use client";

import { useState } from "react";

import type { ServerPaginationConfig } from "@/components/tables/ResponsiveTable";

const DEFAULT_PAGE_SIZE = 20;

function cellText(row: object, key: string): string {
  const parts = key.split(".");
  let value: unknown = row;
  for (const part of parts) {
    if (value == null || typeof value !== "object") return "";
    value = (value as Record<string, unknown>)[part];
  }
  if (value == null) return "";
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value);
}

function normalizeSearchKeys(searchKey: string | string[] | undefined): string[] {
  if (searchKey == null) return [];
  return Array.isArray(searchKey) ? searchKey : [searchKey];
}

function rowMatchesSearch<T extends object>(
  row: T,
  keys: string[],
  needle: string,
): boolean {
  if (!needle) return true;
  if (keys.length === 0) return true;
  return keys.some((key) => cellText(row, key).toLowerCase().includes(needle));
}

function rowMatchesFilters<T extends object>(
  row: T,
  filters: Record<string, string>,
): boolean {
  for (const [key, value] of Object.entries(filters)) {
    if (!value) continue;
    if (cellText(row, key) !== value) return false;
  }
  return true;
}

export function isServerTablePagination(
  pagination: ServerPaginationConfig | undefined,
): pagination is ServerPaginationConfig {
  return pagination != null && typeof pagination.onPageChange === "function";
}

/** Recherche, filtres et pagination locaux quand l’API ne page pas. */
export function useClientTableView<T extends object>({
  data,
  searchKey,
  searchTerm,
  selectedFilters,
  pagination,
}: {
  data: T[];
  searchKey?: string | string[];
  searchTerm: string;
  selectedFilters: Record<string, string>;
  pagination?: ServerPaginationConfig;
}) {
  const server = isServerTablePagination(pagination);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const queryKey = `${searchTerm}\0${JSON.stringify(selectedFilters)}`;
  const [seenQuery, setSeenQuery] = useState(queryKey);
  if (!server && seenQuery !== queryKey) {
    setSeenQuery(queryKey);
    if (page !== 1) setPage(1);
  }

  if (server) {
    return {
      rows: data,
      totalItems: pagination.totalItems,
      currentPage: pagination.currentPage,
      pageSize: pagination.pageSize,
      onPageChange: pagination.onPageChange,
      onPageSizeChange: pagination.onPageSizeChange,
    };
  }

  const needle = searchTerm.trim().toLowerCase();
  const keys = normalizeSearchKeys(searchKey);
  const filtered = data.filter(
    (row) =>
      rowMatchesSearch(row, keys, needle) &&
      rowMatchesFilters(row, selectedFilters),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize) || 1);
  if (page > totalPages) setPage(totalPages);

  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    rows: filtered.slice(start, start + pageSize),
    totalItems: filtered.length,
    currentPage,
    pageSize,
    onPageChange: setPage,
    onPageSizeChange: (size: number) => {
      setPageSize(size);
      setPage(1);
    },
  };
}
