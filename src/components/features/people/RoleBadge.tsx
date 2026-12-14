"use client";

import { Badge } from "@/components/ui/badge";
import { roleLabel } from "@/lib/rbac/roles";
import { cn } from "@/lib/utils";

export function RoleBadge({
  roleCode,
  className,
}: {
  roleCode: string;
  className?: string;
}) {
  return (
    <Badge variant="secondary" className={cn(className)}>
      {roleLabel(roleCode)}
    </Badge>
  );
}
