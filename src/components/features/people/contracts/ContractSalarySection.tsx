import { CircleDollarSign } from "lucide-react";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { t } from "@/i18n/t";
import { formatPriceXaf } from "@/lib/utils";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

function MetaCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

export function ContractSalarySection({
  contract,
  canReadSalary,
}: {
  contract: EmploymentContractDto;
  canReadSalary: boolean;
}) {
  const baseSalary = canReadSalary ? (contract.baseSalary ?? 0) : 0;
  const allowanceAmount = canReadSalary ? (contract.allowanceAmount ?? 0) : 0;
  const total = baseSalary + allowanceAmount;
  const hasSalaryData = canReadSalary && (baseSalary > 0 || allowanceAmount > 0);

  return (
    <section>
      <h3 className="mb-2 text-sm font-medium text-muted-foreground">
        {t("people.contracts.salaryTitle")}
      </h3>
      {canReadSalary ? (
        <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <MetaCell label={t("people.contracts.salary")} value={formatPriceXaf(baseSalary)} />
          <MetaCell label={t("people.contracts.allowance")} value={formatPriceXaf(allowanceAmount)} />
          <MetaCell label={t("people.contracts.monthlyTotal")} value={formatPriceXaf(total)} />
        </div>
      ) : null}
      {!hasSalaryData ? (
        <EmptyStatePanel message={t("people.contracts.salaryEmpty")} />
      ) : null}
    </section>
  );
}
