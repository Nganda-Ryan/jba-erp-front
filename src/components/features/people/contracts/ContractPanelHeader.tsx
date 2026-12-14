import {
  Calendar,
  CheckCircle2,
  Pause,
  Pencil,
  Play,
  Receipt,
  Trash2,
  XCircle,
} from "lucide-react";

import { ContractHeaderActionButton } from "@/components/features/people/contracts/ContractHeaderActionButton";
import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n/t";
import {
  contractPeriodLabel,
  contractStatusBadgeVariant,
  contractTypeLabel,
} from "@/lib/people/employment-contracts";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

export function ContractPanelHeader({
  contract,
  canWrite,
  isActivating,
  isSuspending,
  isReactivating,
  onUpdate,
  onActivate,
  onDelete,
  onSuspend,
  onReactivate,
  onTerminate,
}: {
  contract: EmploymentContractDto | null;
  canWrite: boolean;
  isActivating: boolean;
  isSuspending: boolean;
  isReactivating: boolean;
  onUpdate: (contract: EmploymentContractDto) => void;
  onActivate: (contractId: string) => void;
  onDelete: (contract: EmploymentContractDto) => void;
  onSuspend: (contractId: string) => void;
  onReactivate: (contractId: string) => void;
  onTerminate: (contract: EmploymentContractDto) => void;
}) {
  if (!contract) {
    return (
      <>
        <Receipt className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <h2 className="text-sm font-semibold text-foreground">{t("people.contracts.title")}</h2>
      </>
    );
  }

  const isDraft = contract.status === "DRAFT";
  const isActive = contract.status === "ACTIVE";
  const isSuspended = contract.status === "SUSPENDED";

  return (
    <>
      <Receipt className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      <h2 className="text-sm font-semibold text-foreground">
        {contractTypeLabel(contract.contractType)}
      </h2>
      <Badge variant={contractStatusBadgeVariant(contract.status)}>
        {t(`people.contracts.status.${contract.status}`)}
      </Badge>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Calendar className="size-3.5 shrink-0" aria-hidden />
        {contractPeriodLabel(contract)}
      </p>
      {canWrite ? (
        <div className="ml-auto flex flex-wrap items-center gap-0.5">
          {isDraft ? (
            <>
              <ContractHeaderActionButton
                icon={Pencil}
                label={t("people.contracts.edit")}
                onClick={() => onUpdate(contract)}
              />
              <ContractHeaderActionButton
                icon={CheckCircle2}
                label={t("people.contracts.activate")}
                variant="success"
                disabled={isActivating}
                onClick={() => onActivate(contract.id)}
              />
              <ContractHeaderActionButton
                icon={Trash2}
                label={t("people.contracts.delete")}
                variant="danger"
                onClick={() => onDelete(contract)}
              />
            </>
          ) : null}
          {isActive ? (
            <>
              <ContractHeaderActionButton
                icon={Pause}
                label={t("people.contracts.suspend")}
                variant="warning"
                disabled={isSuspending}
                onClick={() => onSuspend(contract.id)}
              />
              <ContractHeaderActionButton
                icon={XCircle}
                label={t("people.contracts.terminate")}
                variant="danger"
                onClick={() => onTerminate(contract)}
              />
            </>
          ) : null}
          {isSuspended ? (
            <>
              <ContractHeaderActionButton
                icon={Play}
                label={t("people.contracts.reactivate")}
                variant="success"
                disabled={isReactivating}
                onClick={() => onReactivate(contract.id)}
              />
              <ContractHeaderActionButton
                icon={XCircle}
                label={t("people.contracts.terminate")}
                variant="danger"
                onClick={() => onTerminate(contract)}
              />
            </>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
