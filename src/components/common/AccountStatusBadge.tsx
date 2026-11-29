import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n/t";

export function AccountStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "success" : "danger"}>
      {isActive
        ? t("people.status.active")
        : t("people.status.inactive")}
    </Badge>
  );
}