import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n/t";

function roleLabel(code: string): string {
  const key = `org.chart.role.${code}`;
  const resolved = t(key);
  return resolved === key ? code : resolved;
}

export function RoleBadgeList({ roles }: { roles: string[] }) {
  const visible = roles.slice(0, 3);
  const extra = roles.length - visible.length;

  if (roles.length === 0) return null;

  return (
    <span className="flex flex-wrap items-center gap-1">
      {visible.map((role) => (
        <Badge key={role} variant="secondary" className="text-[10px] font-normal">
          {roleLabel(role)}
        </Badge>
      ))}
      {extra > 0 ? (
        <Badge variant="outline" className="text-[10px] font-normal">
          +{extra}
        </Badge>
      ) : null}
    </span>
  );
}