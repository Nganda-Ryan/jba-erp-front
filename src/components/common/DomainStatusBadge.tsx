import {
  domainStatusDefinition,
  isDomainStatusCode,
  type DomainStatusCode,
} from "@/lib/attendance/status";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import type { FrMessageKey } from "@/i18n/fr";

export function DomainStatusBadge({ code }: { code: DomainStatusCode | string }) {
  if (!isDomainStatusCode(code)) {
    return (
      <Badge variant="outline" aria-label={code}>
        {code}
      </Badge>
    );
  }

  const definition = domainStatusDefinition(code);
  const Icon = definition.icon;
  const label = t(definition.labelKey as FrMessageKey);
  const tooltip = t(definition.tooltipKey as FrMessageKey);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant={definition.variant} className="gap-1">
          <Icon size={14} aria-hidden />
          <span>{label}</span>
        </Badge>
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}