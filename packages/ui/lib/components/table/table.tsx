"use client";

import React, { useState, useEffect, Fragment, type ComponentType } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useReactTable,
  type RowData,
  type Row as TanstackRow,
  type Cell as TanstackCell,
  type CellContext as TanstackCellContext,
  type Table as TanstackTable,
} from "@tanstack/react-table";
import { Icon } from "../icon";
import { Input } from "../input";
import { Button } from "../button";
import { TableSkeleton } from "../skeleton";

// Tanstack / DataTable Types
export type Row<TData extends RowData> = TanstackRow<TData>;
export type Cell<TData extends RowData, TValue = unknown> = TanstackCell<TData, TValue>;
export type CellContext<TData extends RowData, TValue = unknown> = TanstackCellContext<TData, TValue>;
export type DataTableColumnDef<TData extends RowData, TValue = unknown> = ColumnDef<TData, TValue> & { width?: number | string };
export type DataTableRef<TData extends RowData> = TanstackTable<TData>;

export interface SortState<T extends string> {
  id: T;
  direction: "asc" | "desc";
}

export interface Resident {
  name: string;
  flat?: string;
  residence?: string;
  phone?: string;
  phone_no?: string;
  monthlyRate?: number;
  designation?: string | null;
}

export interface Props extends React.TableHTMLAttributes<HTMLTableElement> {
  children?: React.ReactNode;
  inline?: boolean;
  residents?: any[];
  data?: any[];
  columns?: any[];
  headers?: string[];
  getValue?: (row: any, columnIndex: number) => string | number;
  renderCell?: (row: any, column: string, index: number) => React.ReactNode;
  onCellClick?: (row: any, columnIndex: number) => void;
  onValueChange?: (row: any, columnIndex: number, value: string) => void;
  onMonthlyRateChange?: (row: any, value: string) => void;
  onMonthlyFeeChange?: (value: string) => void;
  onYearlyFeeChange?: (value: string) => void;
  theme?: "blue";
  minWidthClass?: string;
  className?: string;
  enableLock?: boolean;
  type?: "numerical" | "general";
  monthlyFee?: string;
  yearlyFee?: string;
  showMonthlyFeeLegend?: boolean;
  showYearlyFeeLegend?: boolean;
  showMonthlyRate?: boolean;
  showYearlyRate?: boolean;
  storageKey?: string;
  expectedPassword?: string;
  readOnly?: boolean;
  onRowClick?: (row: any) => void;
  onHeaderClick?: (columnIndex: number) => void;
  selectedColumnIndex?: number;
  tight?: boolean;
  getRowClass?: (row: any) => string;
  getCellClass?: (row: any, columnIndex: number) => string;
  sortColumn?: string;
  sortOrder?: "asc" | "desc" | "";
  onSortChange?: (column: string) => void;
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  overflowVisible?: boolean;
  getCellTitle?: (row: any, columnIndex: number) => string;
  readOnlyCells?: boolean;
  // DataTable specific props
  getRowId?: (row: any, index: number) => string;
  columnVisibility?: Record<string, boolean>;
  sort?: SortState<any>;
  onHeaderSortClick?: (sort: SortState<any> | undefined) => void;
  renderChild?: ComponentType<{ row: any }>;
  isLoading?: boolean;
  isFixed?: boolean;
  rowClassName?: (row: any) => string | undefined;
  showCellBorders?: boolean;
  expandedRowIds?: string[];
  onRowExpandToggle?: (rowId: string) => void;
  tableRef?: React.Ref<TanstackTable<any>>;
  bulletLines?: boolean;
  pagination?: boolean;
  onPageChange?: (page: number) => void;
  pageIndex?: number;
  pageSize?: number;
  rowCount?: number;
}

const changeSort = <T extends string>(
  columnId: T,
  currentSort?: SortState<T>
) => {
  if (currentSort && currentSort.id === columnId) {
    if (currentSort.direction === "asc") {
      return { id: columnId, direction: "desc" } as SortState<T>;
    } else if (currentSort.direction === "desc") {
      return undefined;
    }
  } else return { id: columnId, direction: "asc" } as SortState<T>;
};

// Subcomponents
export const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className = "", ...props }, ref) => (
    <thead ref={ref} className={`top-0 z-10 bg-slate-50 border-b border-gray-400 ${className}`.trim()} {...props} />
  )
);
TableHeader.displayName = "TableHeader";

export const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className = "", ...props }, ref) => (
    <tbody ref={ref} className={`divide-y divide-gray-100 ${className}`.trim()} {...props} />
  )
);
TableBody.displayName = "TableBody";

export const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className = "", ...props }, ref) => (
    <tfoot ref={ref} className={`border-t bg-gray-50/50 font-medium ${className}`.trim()} {...props} />
  )
);
TableFooter.displayName = "TableFooter";

export const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className = "", ...props }, ref) => (
    <tr ref={ref} className={`border-b border-gray-50 hover:bg-blue-50/20 transition-colors duration-150 group ${className}`.trim()} {...props} />
  )
);
TableRow.displayName = "TableRow";

export const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className = "", ...props }, ref) => (
    <th ref={ref} className={`p-3 text-xs uppercase tracking-tighter font-black text-gray-100 ${className}`.trim()} {...props} />
  )
);
TableHead.displayName = "TableHead";

export const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
  ({ className = "", ...props }, ref) => (
    <td ref={ref} className={`p-2 text-sm ${className}`.trim()} {...props} />
  )
);
TableCell.displayName = "TableCell";

// Unified Table Component
export function Table({
  children,
  inline = false,
  residents,
  data,
  columns,
  headers,
  getValue,
  renderCell,
  onCellClick,
  onValueChange,
  onMonthlyRateChange,
  onMonthlyFeeChange,
  onYearlyFeeChange,
  theme,
  minWidthClass = "min-w-[1000px]",
  className = "",
  enableLock = false,
  type = "general",
  monthlyFee,
  yearlyFee,
  showMonthlyFeeLegend = true,
  showYearlyFeeLegend = true,
  showMonthlyRate = true,
  showYearlyRate = false,
  storageKey,
  expectedPassword = "",
  readOnly = false,
  onRowClick,
  onHeaderClick,
  selectedColumnIndex,
  tight = false,
  getRowClass,
  getCellClass,
  sortColumn,
  sortOrder,
  onSortChange,
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  overflowVisible = false,
  getCellTitle,
  readOnlyCells = false,
  // Tanstack/DataTable props
  getRowId,
  columnVisibility,
  sort,
  onHeaderSortClick,
  renderChild: RenderChild,
  isLoading = false,
  isFixed = false,
  rowClassName,
  showCellBorders,
  onRowExpandToggle,
  tableRef,
  bulletLines = false,
  pagination = false,
  onPageChange,
  pageIndex = 0,
  pageSize = 10,
  rowCount = 0,
  ...restProps
}: Props) {
  // Mode 1: Primitive Table mode with explicit children
  if (children) {
    return (
      <div className={`relative w-full ${overflowVisible ? "" : "overflow-auto"}`}>
        <table className={`w-full caption-bottom text-sm ${className}`.trim()} {...restProps}>
          {children}
        </table>
      </div>
    );
  }

  // Mode 2: TanStack Data Table mode if columns array contains column objects (with header / accessorKey)
  const isTanStackMode = Array.isArray(columns) && columns.length > 0 && typeof columns[0] === "object";

  if (isTanStackMode) {
    const tableData = data || [];
    const tableColumns = columns as DataTableColumnDef<any>[];

    const table = useReactTable({
      data: tableData,
      columns: tableColumns,
      getRowId: getRowId ? (row, index) => getRowId(row, index) : undefined,
      getCoreRowModel: getCoreRowModel(),
      state: {
        columnVisibility,
      },
      ...(RenderChild && {
        getExpandedRowModel: getExpandedRowModel(),
        getRowCanExpand: () => true,
      }),
    });

    useEffect(() => {
      if (tableRef && typeof tableRef === "object" && "current" in tableRef) {
        (tableRef as React.MutableRefObject<TanstackTable<any>>).current = table;
      } else if (typeof tableRef === "function") {
        tableRef(table);
      }
    }, [table, tableRef]);

    const { rows } = table.getRowModel();
    const headerGroups = table.getHeaderGroups();

    const visibleColumnWidths = headerGroups[0]?.headers.map((header) => {
      const colDef = header.column.columnDef;
      return "width" in colDef && (typeof colDef.width === "number" || typeof colDef.width === "string")
        ? colDef.width
        : undefined;
    });

    return (
      <div className={`relative w-full ${overflowVisible ? "" : "overflow-auto"}`}>
        <table className={`w-full caption-bottom text-sm ${isFixed ? "table-fixed" : ""} ${className}`.trim()} {...restProps}>
          <TableHeader>
            {headerGroups.map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, i) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    onClick={() =>
                      header.column.columnDef.enableSorting !== false &&
                      onHeaderSortClick?.(changeSort(header.id as string, sort))
                    }
                    className={`
                      overflow-hidden overflow-ellipsis border-gray-100/20
                      ${showCellBorders ? "border-b" : ""}
                      ${showCellBorders && i !== 0 ? "border-l" : ""}
                    `.trim().replace(/\s+/g, ' ')}
                    style={{
                      width:
                        "width" in header.column.columnDef &&
                        (typeof header.column.columnDef.width === "string" ||
                          typeof header.column.columnDef.width === "number")
                          ? header.column.columnDef.width
                          : "auto",
                    }}
                  >
                    <div
                      className={`flex items-center gap-1 ${
                        header.column.columnDef.enableSorting !== false &&
                        onHeaderSortClick &&
                        "cursor-pointer select-none transition-all hover:text-black/90"
                      }`}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.columnDef.enableSorting !== false &&
                        onHeaderSortClick &&
                        (sort?.id === header.column.id ? (
                          sort.direction === "asc" ? (
                            <Icon size="base" type="keyboard_arrow_up" className="w-4 h-4 rounded-sm bg-black/90 text-white" />
                          ) : (
                            <Icon size="base" type="keyboard_arrow_down" className="w-4 h-4 rounded-sm bg-black/90 text-white" />
                          )
                        ) : (
                          <Icon size="base" type="expand_all" className="w-4 h-4" />
                        ))}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          {isLoading ? (
            <TableSkeleton
              columnCount={headerGroups[0]?.headers.length ?? tableColumns.length}
              columnWidths={visibleColumnWidths}
              showCellBorders={showCellBorders}
            />
          ) : (
            <TableBody>
              {rows?.length ? (
                rows.map((row, rowI) => {
                  const visibleCells = row.getVisibleCells();
                  const originalGetToggleExpandedHandler = row.getToggleExpandedHandler;
                  row.getToggleExpandedHandler = () => () => {
                    onRowExpandToggle?.(row.id);
                    originalGetToggleExpandedHandler()();
                  };

                  return (
                    <Fragment key={row.id}>
                      <TableRow
                        data-state={row.getIsSelected() && "selected"}
                        className={`${rowClassName?.(row.original) || ""}`.trim()}
                      >
                        {visibleCells.map((cell, cellI) => (
                          <TableCell
                            key={cell.id}
                            className={`
                              overflow-hidden overflow-ellipsis border-gray-100/20
                              ${showCellBorders && cellI !== 0 ? "border-l" : ""}
                              ${showCellBorders && rowI !== rows.length - 1 ? "border-b" : ""}
                              ${bulletLines && cellI === 0 ? "relative" : ""}
                            `.trim().replace(/\s+/g, ' ')}
                            style={{
                              width:
                                "width" in cell.column.columnDef &&
                                (typeof cell.column.columnDef.width === "string" ||
                                  typeof cell.column.columnDef.width === "number")
                                  ? cell.column.columnDef.width
                                  : "auto",
                            }}
                          >
                            {bulletLines && inline && cellI === 0 && (
                              <>
                                <div
                                  className={`absolute left-4 top-0 w-px ${rowI === rows.length - 1 ? "h-[calc(50%+1px)]" : "h-full"}`.trim()}
                                  style={{ backgroundColor: "rgb(209 209 209)" }}
                                />
                                <div
                                  className="absolute left-4 top-1/2 w-6 h-px"
                                  style={{ backgroundColor: "rgb(209 209 209)" }}
                                />
                              </>
                            )}
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                      {RenderChild && row.getIsExpanded() && (
                        <TableRow key={`${row.id}-child`}>
                          <TableCell colSpan={tableColumns.length} className="p-0">
                            <RenderChild row={row.original} />
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={tableColumns.length} className="h-6 text-center text-[#B8BCB9]">
                    Keine Daten vorhanden.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          )}
          {pagination && (
            <TableFooter className="border-gray-400">
              <TableRow>
                <TableCell colSpan={headerGroups[0]?.headers.length ?? tableColumns.length} className="p-0">
                  <div className="flex w-full items-center justify-between py-1 px-4">
                    <div className="text-sm text-gray-100 w-32">
                      {table.getRowModel().rows.length} of {rowCount} rows
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onPageChange?.(Math.max(0, pageIndex - 1))}
                        disabled={pageIndex === 0}
                        icon={{ left: "keyboard_arrow_left" }}
                      />
                      <div className="flex h-6 min-w-[3rem] items-center justify-center rounded-md border border-gray-400 px-3 text-sm">
                        {pageIndex + 1}/{Math.ceil(rowCount / pageSize)}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          onPageChange?.(Math.min(Math.ceil(rowCount / pageSize) - 1, pageIndex + 1))
                        }
                        disabled={pageIndex + 1 >= Math.ceil(rowCount / pageSize)}
                        icon={{ left: "keyboard_arrow_right" }}
                      />
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </table>
      </div>
    );
  }

  // Mode 3: Traditional Resident / String Column Table mode
  const [isUnlocked, setIsUnlocked] = useState(!enableLock);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [editingCell, setEditingCell] = useState<{ resIdx: number; colIdx: number } | null>(null);
  const [tempValue, setTempValue] = useState("");

  const stringColumns = (columns as string[]) || [];
  const rowData = residents || data || [];

  useEffect(() => {
    if (enableLock && storageKey) {
      const saved = localStorage.getItem(storageKey);
      if (saved === "true") setIsUnlocked(true);
    }
  }, [enableLock, storageKey]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === expectedPassword) {
      setIsUnlocked(true);
      if (storageKey) localStorage.setItem(storageKey, "true");
      setError("");
    } else {
      setError("Incorrect password");
    }
  };

  return (
    <div className={`w-full overflow-hidden flex flex-col gap-4 font-sans ${className}`.trim()}>
      {onSearchChange && (
        <div className="flex justify-between items-center px-1">
          <div className="w-72">
            <Input
              id="table-search"
              label="Search"
              hideLabel
              type="text"
              placeholder={searchPlaceholder}
              value={search || ""}
              onChange={(e) => onSearchChange(e.target.value)}
              icon={{ left: <Icon type="search" /> }}
            />
          </div>
        </div>
      )}

      {enableLock && !isUnlocked ? (
        <div className="flex flex-col items-center justify-center p-8 border border-gray-400 rounded-xl bg-gray-50/50 my-4 max-w-md mx-auto w-full">
          <Icon type="lock" className="text-4xl text-gray-200 mb-2" />
          <h3 className="text-lg font-bold text-gray-100 mb-1">Locked Content</h3>
          <p className="text-sm text-gray-200 mb-4 text-center">
            Enter password to view sensitive table data.
          </p>
          <form onSubmit={handleUnlock} className="flex flex-col gap-2 w-full">
            <Input
              id="table-lock-password"
              label="Password"
              hideLabel
              type="password"
              placeholder="Enter password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={error}
            />
            <Button type="submit" variant="primary" label="Unlock" />
          </form>
        </div>
      ) : (
        <div className={`relative w-full ${overflowVisible ? "" : "overflow-auto"} rounded-xl border border-gray-400 shadow-sm bg-white`}>
          <table className={`w-full text-left border-collapse ${minWidthClass}`}>
            <thead>
              <tr className="border-b border-gray-400 bg-slate-50">
                {type !== "general" && (
                  <>
                    <th className="p-3 text-xs uppercase tracking-tighter font-black text-gray-100">Name</th>
                    <th className="p-3 text-xs uppercase tracking-tighter font-black text-gray-100">Residence / Flat</th>
                    <th className="p-3 text-xs uppercase tracking-tighter font-black text-gray-100 pr-6">Phone</th>
                    {showMonthlyRate && (
                      <th className="p-3 text-xs uppercase tracking-tighter font-black text-gray-100">Monthly Rate</th>
                    )}
                    {showYearlyRate && (
                      <th className="p-3 text-xs uppercase tracking-tighter font-black text-gray-100">Yearly Rate</th>
                    )}
                  </>
                )}
                {(headers || stringColumns || []).map((col: string, idx: number) => {
                  const isSelected = selectedColumnIndex === idx;
                  const headerHighlight = isSelected ? "bg-blue-100/50 text-blue-600" : "bg-slate-50 text-gray-100";
                  const columnKey = stringColumns?.[idx] || "";
                  const isSortable = !!onSortChange && type === "general";
                  const isSorted = sortColumn === columnKey;

                  return (
                    <th
                      key={idx}
                      className={`p-3 text-xs uppercase tracking-tighter font-black transition-colors ${headerHighlight} ${
                        type === "general" ? "text-left" : "text-center"
                      } ${onHeaderClick || isSortable ? "cursor-pointer hover:bg-gray-500" : ""}`}
                      onClick={() => {
                        if (isSortable) onSortChange(columnKey);
                        else onHeaderClick?.(idx);
                      }}
                    >
                      <div className={`flex items-center w-full ${type === "general" ? "justify-between" : "justify-center gap-1"}`}>
                        <span>{col}</span>
                        {isSorted && sortOrder !== "" && (
                          <span className="flex items-center transition-colors text-blue-500">
                            {sortOrder === "desc" ? (
                              <Icon type="keyboard_arrow_down" className="text-[20px]" />
                            ) : (
                              <Icon type="keyboard_arrow_up" className="text-[20px]" />
                            )}
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rowData.map((row: any, idx: number) => (
                <tr
                  key={idx}
                  className={`border-b border-gray-50 hover:bg-blue-50/20 transition-colors duration-150 group ${
                    getRowClass ? getRowClass(row) : ""
                  }`}
                >
                  {type !== "general" && (
                    <>
                      <td
                        className={`${tight ? "py-1 px-2" : "py-2 px-4 md:px-6"} z-10 whitespace-nowrap transition-colors text-sm font-medium ${
                          onRowClick ? "cursor-pointer" : ""
                        }`}
                        onClick={() => onRowClick?.(row)}
                      >
                        {row.name}
                      </td>
                      <td
                        className={`${tight ? "py-1 px-2" : "py-2 px-4"} text-sm whitespace-nowrap ${
                          onRowClick ? "cursor-pointer" : ""
                        }`}
                        onClick={() => onRowClick?.(row)}
                      >
                        <div className="flex items-center gap-2">{row.residence || row.flat}</div>
                      </td>
                      <td
                        className={`${tight ? "py-1 px-2" : "py-2 px-4"} text-sm pr-6 whitespace-nowrap ${
                          onRowClick ? "cursor-pointer" : ""
                        }`}
                        onClick={() => onRowClick?.(row)}
                      >
                        {row.phone_no || row.phone}
                      </td>
                      {showMonthlyRate && (
                        <td
                          className={`${tight ? "py-1 px-2" : "py-2 px-4"} text-sm font-bold text-blue-600 whitespace-nowrap ${
                            readOnly ? "" : "cursor-pointer hover:bg-blue-50"
                          }`}
                          onClick={() => {
                            if (!readOnly) {
                              setEditingCell({ resIdx: idx, colIdx: -1 });
                              setTempValue(String(row.monthlyRate || 0));
                            }
                          }}
                        >
                          {editingCell?.resIdx === idx && editingCell?.colIdx === -1 ? (
                            <input
                              autoFocus
                              className="w-16 text-xs p-1 border rounded text-center outline-none focus:border-blue-500"
                              value={tempValue}
                              onChange={(e) => setTempValue(e.target.value)}
                              onBlur={() => {
                                onMonthlyRateChange?.(row, tempValue);
                                setEditingCell(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur();
                              }}
                            />
                          ) : (
                            `₹ ${(row.monthlyRate || 1000).toLocaleString()}`
                          )}
                        </td>
                      )}
                      {showYearlyRate && (
                        <td className={`${tight ? "py-1 px-2" : "py-2 px-4"} text-sm font-bold text-blue-600 whitespace-nowrap`}>
                          {yearlyFee || "₹ 0"}
                        </td>
                      )}
                    </>
                  )}
                  {(stringColumns || []).map((col: string, colIdx: number) => {
                    if (type === "general") {
                      return (
                        <td
                          key={colIdx}
                          className={`${tight ? "py-2 px-2" : "py-4 px-4"} text-left`}
                          title={getCellTitle ? getCellTitle(row, colIdx) : undefined}
                        >
                          {renderCell ? renderCell(row, col, colIdx) : row[col] || "-"}
                        </td>
                      );
                    } else {
                      const isEditing = editingCell?.resIdx === idx && editingCell?.colIdx === colIdx;
                      const value = getValue ? getValue(row, colIdx) : "";
                      const isSelected = selectedColumnIndex === colIdx;
                      const cellHighlight = isSelected ? "bg-blue-50/10" : "";

                      return (
                        <td
                          key={colIdx}
                          className={`py-1 px-2 text-center transition-colors ${cellHighlight} ${
                            readOnly || readOnlyCells ? "" : "cursor-pointer"
                          } ${getCellClass ? getCellClass(row, colIdx) : ""}`}
                          title={getCellTitle ? getCellTitle(row, colIdx) : undefined}
                          onClick={() => {
                            if (!readOnly && !readOnlyCells && !isEditing) {
                              setEditingCell({ resIdx: idx, colIdx: colIdx });
                              setTempValue(String(value));
                              onCellClick?.(row, colIdx);
                            }
                          }}
                        >
                          {isEditing ? (
                            <input
                              autoFocus
                              className="w-16 text-xs p-1 border rounded text-center outline-none focus:border-blue-500"
                              value={tempValue}
                              onChange={(e) => setTempValue(e.target.value)}
                              onBlur={() => {
                                onValueChange?.(row, colIdx, tempValue);
                                setEditingCell(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur();
                              }}
                            />
                          ) : (
                            <span className={`text-sm ${isSelected ? "font-bold" : ""}`}>
                              {value !== undefined && value !== null ? String(value) : "-"}
                            </span>
                          )}
                        </td>
                      );
                    }
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Attach subcomponents to Table
Table.Header = TableHeader;
Table.Body = TableBody;
Table.Footer = TableFooter;
Table.Row = TableRow;
Table.Head = TableHead;
Table.Cell = TableCell;
Table.Skeleton = TableSkeleton;

export const DataTable = Table;

export default Table;
