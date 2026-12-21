import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

export function AccountStatusBadge({
  isActive,
  className,
}: {
  isActive: boolean;
  className?: string;
}) {
  return (
    <Badge
      variant={isActive ? "success" : "danger"}
      className={cn(className)}
    >
      {isActive
        ? t("people.status.active")
        : t("people.status.inactive")}
    </Badge>
  );
}
