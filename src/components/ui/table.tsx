import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

function Table({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <table className={cn("min-w-full text-left text-sm", className)}>
      {children}
    </table>
  );
}

function TableHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <thead className={cn("bg-muted/60 text-muted-foreground", className)}>
      {children}
    </thead>
  );
}

function TableBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <tbody className={className}>{children}</tbody>;
}

function TableRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <tr className={cn("border-t border-border", className)}>{children}</tr>
  );
}

function TableCell({
  children,
  isHeader = false,
  className,
}: {
  children?: ReactNode;
  isHeader?: boolean;
  className?: string;
}) {
  const CellTag = isHeader ? "th" : "td";
  return (
    <CellTag
      className={cn(
        "px-3 py-2",
        isHeader && "font-medium",
        className,
      )}
    >
      {children}
    </CellTag>
  );
}

export { Table, TableHeader, TableBody, TableRow, TableCell };
