import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n/t";
import {
  contractPeriodLabel,
  contractStatusBadgeVariant,
  contractTypeLabel,
} from "@/lib/people/employment-contracts";
import { cn } from "@/lib/utils";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

export function ContractSidebar({
  contracts,
  activeId,
  canCreate,
  onSelect,
  onCreate,
}: {
  contracts: EmploymentContractDto[];
  activeId: string | null;
  canCreate: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-2">
      {canCreate ? (
        <button
          type="button"
          onClick={onCreate}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
        >
          <Plus className="size-4" aria-hidden />
          {t("people.contracts.new")}
        </button>
      ) : null}
      <nav className="min-h-0 space-y-0.5 overflow-y-auto" aria-label={t("people.contracts.title")}>
        {contracts.map((contract) => {
          const selected = contract.id === activeId;
          return (
            <button
              key={contract.id}
              type="button"
              onClick={() => onSelect(contract.id)}
              className={cn(
                "w-full rounded-lg px-3 py-2 text-left transition-colors",
                selected
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <div className="mb-0.5 flex items-center justify-between gap-1">
                <span className="text-sm font-medium">{contractTypeLabel(contract.contractType)}</span>
                <Badge variant={contractStatusBadgeVariant(contract.status)}>
                  {t(`people.contracts.status.${contract.status}`)}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{contractPeriodLabel(contract)}</p>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
