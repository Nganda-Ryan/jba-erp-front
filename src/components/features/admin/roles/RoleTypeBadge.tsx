import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n/t";

export function RoleTypeBadge({ isSystem }: { isSystem: boolean }) {
  if (isSystem) {
    return (
      <Badge variant="info">{t("admin.roles.type.system")}</Badge>
    );
  }
  return (
    <Badge variant="secondary">{t("admin.roles.type.custom")}</Badge>
  );
}