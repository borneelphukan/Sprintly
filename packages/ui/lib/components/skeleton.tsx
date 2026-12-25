import * as React from "react";
import { TableBody, TableCell, TableRow } from "./table/table";

function Skeleton({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={`bg-gray-50 animate-pulse rounded-md ${className}`.trim()}
      {...props}
    />
  );
}

interface TableSkeletonProps {
  columnCount: number;
  rowCount?: number;
  columnWidths?: (number | string | undefined)[];
  showCellBorders?: boolean;
  className?: string;
}

function TableSkeleton({
  columnCount,
  rowCount = 5,
  columnWidths,
  showCellBorders,
  className = "",
}: TableSkeletonProps) {
  return (
    <TableBody className={className}>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columnCount }).map((_, cellIndex) => {
            const width = columnWidths?.[cellIndex];
            const widthStyle =
              typeof width === "number"
                ? `${width}px`
                : typeof width === "string"
                  ? width
                  : undefined;

            return (
              <TableCell
                key={cellIndex}
                className={`
                  overflow-hidden overflow-ellipsis border-gray-100/20
                  ${showCellBorders && cellIndex !== 0 ? "border-l" : ""}
                  ${showCellBorders && rowIndex !== rowCount - 1 ? "border-b" : ""}
                `.trim().replace(/\s+/g, ' ')}
                style={widthStyle ? { width: widthStyle } : undefined}
              >
                <Skeleton className="h-5 w-full" />
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </TableBody>
  );
}

export { Skeleton, TableSkeleton };

type ButtonSkeletonProps = React.HTMLAttributes<HTMLDivElement> & {
  className?: string;
};

const ButtonSkeleton = ({
  className,
  ...props
}: ButtonSkeletonProps) => {
  return (
    <div
      data-slot="button-skeleton"
      className={`bg-gray-100 h-10 w-10 rounded-full animate-pulse ${className}`.trim()}
      {...props}
    />
  );
};

export { ButtonSkeleton };
