"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/erp/primitives";

export type Column<T> = {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  width?: string;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  hidden?: boolean;
};

export type FilterConfig<T> = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
  match: (row: T, value: string) => boolean;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  searchPlaceholder?: string;
  searchFields?: (row: T) => string;
  filters?: FilterConfig<T>[];
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  bulkActions?: (selectedIds: string[], clear: () => void) => ReactNode;
  toolbarExtras?: ReactNode;
  rowActions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  initialSort?: { key: string; direction: "asc" | "desc" };
  /** Pre-selected filter values, e.g. when arriving from a deep link. */
  initialFilters?: Record<string, string>;
  dense?: boolean;
};

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  searchPlaceholder = "Search records…",
  searchFields,
  filters = [],
  selectable,
  selected: controlledSelected,
  onSelectedChange,
  bulkActions,
  toolbarExtras,
  rowActions,
  onRowClick,
  pageSizeOptions = [10, 20, 50, 100],
  defaultPageSize = 10,
  emptyTitle = "No records found",
  emptyDescription = "Adjust your search or filters to widen the results.",
  emptyAction,
  initialSort,
  initialFilters,
  dense,
}: Props<T>) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ key: string; direction: "asc" | "desc" } | null>(initialSort ?? null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [filterValues, setFilterValues] = useState<Record<string, string>>(initialFilters ?? {});
  const [hiddenColumns, setHiddenColumns] = useState<string[]>(columns.filter((c) => c.hidden).map((c) => c.key));
  const [columnMenu, setColumnMenu] = useState(false);
  const [internalSelected, setInternalSelected] = useState<string[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);
  const selected = controlledSelected ?? internalSelected;

  const setSelected = (ids: string[]) => {
    setInternalSelected(ids);
    onSelectedChange?.(ids);
  };

  useEffect(() => {
    if (initialFilters) setFilterValues(initialFilters);
    // Deep-link filters are re-applied whenever the URL target changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(initialFilters ?? {})]);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setColumnMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const visibleColumns = columns.filter((column) => !hiddenColumns.includes(column.key));

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (term) {
        const haystack = searchFields
          ? searchFields(row).toLowerCase()
          : JSON.stringify(row).toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return filters.every((filter) => {
        const value = filterValues[filter.key];
        if (!value) return true;
        return filter.match(row, value);
      });
    });
  }, [rows, search, filters, filterValues, searchFields]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const column = columns.find((c) => c.key === sort.key);
    if (!column?.sortValue) return filtered;
    return [...filtered].sort((a, b) => {
      const av = column.sortValue!(a);
      const bv = column.sortValue!(b);
      if (typeof av === "number" && typeof bv === "number") {
        return sort.direction === "asc" ? av - bv : bv - av;
      }
      return sort.direction === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [filtered, sort, columns]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const paged = sorted.slice(currentPage * pageSize, currentPage * pageSize + pageSize);
  const activeFilters = Object.values(filterValues).filter(Boolean).length;

  const toggleSort = (key: string) => {
    setSort((current) => {
      if (current?.key !== key) return { key, direction: "asc" };
      if (current.direction === "asc") return { key, direction: "desc" };
      return null;
    });
  };

  const clear = () => {
    setSearch("");
    setFilterValues({});
    setPage(0);
    setSelected([]);
  };

  const pageIds = paged.map(getRowId);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_#17292306]">
      <div className="table-toolbar">
        <div className="relative min-w-[170px] flex-1">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder={searchPlaceholder}
            className="h-8 pl-8 text-[11px]"
            aria-label={searchPlaceholder}
          />
          {search ? (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              onClick={() => setSearch("")}
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        {filters.map((filter) => (
          <select
            key={filter.key}
            aria-label={filter.label}
            value={filterValues[filter.key] ?? ""}
            onChange={(event) => {
              setFilterValues((current) => ({ ...current, [filter.key]: event.target.value }));
              setPage(0);
            }}
            className="erp-select h-8 max-w-[190px] text-[11px]"
          >
            <option value="">{filter.label}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}
        {activeFilters || search ? (
          <Button variant="ghost" size="sm" onClick={clear} className="text-[11px] text-slate-500">
            Reset
          </Button>
        ) : null}
        <div className="ml-auto flex items-center gap-2">
          {toolbarExtras}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              className="column-menu-trigger inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2 text-[11px] text-slate-600 hover:bg-slate-50"
              onClick={() => setColumnMenu((value) => !value)}
              aria-expanded={columnMenu}
            >
              <Columns3 className="size-3.5" /> Columns
            </button>
            {columnMenu ? (
              <div className="column-menu-list">
                <p className="px-1 text-[9px] font-semibold uppercase tracking-wide text-slate-400">Toggle columns</p>
                {columns.map((column) => (
                  <label key={column.key}>
                    <input
                      type="checkbox"
                      className="erp-checkbox"
                      checked={!hiddenColumns.includes(column.key)}
                      onChange={(event) =>
                        setHiddenColumns((current) =>
                          event.target.checked
                            ? current.filter((key) => key !== column.key)
                            : [...current, column.key],
                        )
                      }
                    />
                    {column.header}
                  </label>
                ))}
              </div>
            ) : null}
          </div>
          <span className="hidden items-center gap-1 text-[10px] text-slate-400 sm:inline-flex">
            <SlidersHorizontal className="size-3" /> {sorted.length} records
          </span>
        </div>
      </div>

      {selectable && selected.length && bulkActions ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-teal-100 bg-teal-50/70 px-3 py-2 text-[11px] text-teal-900">
          <strong>{selected.length} selected</strong>
          {bulkActions(selected, () => setSelected([]))}
          <button type="button" onClick={() => setSelected([])} className="ml-auto text-[11px] text-teal-700 underline-offset-2 hover:underline">
            Clear selection
          </button>
        </div>
      ) : null}

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {selectable ? (
                <th className="w-9">
                  <input
                    type="checkbox"
                    className="erp-checkbox"
                    aria-label="Select all rows on this page"
                    checked={allPageSelected}
                    onChange={(event) => {
                      if (event.target.checked) {
                        setSelected([...new Set([...selected, ...pageIds])]);
                      } else {
                        setSelected(selected.filter((id) => !pageIds.includes(id)));
                      }
                    }}
                  />
                </th>
              ) : null}
              {visibleColumns.map((column) => (
                <th key={column.key} style={{ width: column.width }} className={cn(column.align === "right" && "text-right", column.align === "center" && "text-center")}>
                  {column.sortValue ? (
                    <button type="button" onClick={() => toggleSort(column.key)} className="inline-flex items-center gap-1 hover:text-slate-700">
                      {column.header}
                      {sort?.key === column.key ? (
                        sort.direction === "asc" ? (
                          <ArrowUp className="size-3 text-teal-700" />
                        ) : (
                          <ArrowDown className="size-3 text-teal-700" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3 text-slate-300" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
              {rowActions ? <th className="w-10 text-right">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)}>
                  <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} className="py-12" />
                </td>
              </tr>
            ) : (
              paged.map((row) => {
                const id = getRowId(row);
                return (
                  <tr
                    key={id}
                    className={cn(onRowClick && "cursor-pointer", dense ? "[&>td]:h-9" : undefined)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {selectable ? (
                      <td onClick={(event) => event.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="erp-checkbox"
                          aria-label={`Select ${id}`}
                          checked={selected.includes(id)}
                          onChange={(event) =>
                            setSelected(
                              event.target.checked
                                ? [...selected, id]
                                : selected.filter((value) => value !== id),
                            )
                          }
                        />
                      </td>
                    ) : null}
                    {visibleColumns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(column.align === "right" && "text-right", column.align === "center" && "text-center")}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                    {rowActions ? (
                      <td className="text-right" onClick={(event) => event.stopPropagation()}>
                        {rowActions(row)}
                      </td>
                    ) : null}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="table-pagination">
        <span>
          Showing <strong>{sorted.length === 0 ? 0 : currentPage * pageSize + 1}–{Math.min(sorted.length, (currentPage + 1) * pageSize)}</strong> of <strong>{sorted.length}</strong>
        </span>
        <div className="flex items-center gap-2">
          <select
            aria-label="Rows per page"
            className="h-7 rounded border border-slate-200 bg-white px-1 text-[10px] text-slate-600"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(0);
            }}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option} / page
              </option>
            ))}
          </select>
          <button
            type="button"
            className="icon-action disabled:opacity-40"
            aria-label="Previous page"
            disabled={currentPage === 0}
            onClick={() => setPage((value) => Math.max(0, value - 1))}
          >
            <ChevronLeft />
          </button>
          <span className="min-w-14 text-center text-[10px]">
            Page <strong>{currentPage + 1}</strong> / {pageCount}
          </span>
          <button
            type="button"
            className="icon-action disabled:opacity-40"
            aria-label="Next page"
            disabled={currentPage >= pageCount - 1}
            onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
