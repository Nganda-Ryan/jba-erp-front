import { t } from "@/i18n/t";
import { formatShortDate } from "@/lib/utils";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

function MetaCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

export function ContractDetailSection({ contract }: { contract: EmploymentContractDto }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-medium text-muted-foreground">
        {t("people.contracts.detailTitle")}
      </h3>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <MetaCell label={t("people.contracts.start")} value={formatShortDate(contract.startDate)} />
        <MetaCell
          label={t("people.contracts.end")}
          value={contract.endDate ? formatShortDate(contract.endDate) : t("people.contracts.openEnded")}
        />
        <MetaCell
          label={t("people.contracts.status")}
          value={t(`people.contracts.status.${contract.status}`)}
        />
      </div>
      <div className="mt-3 space-y-1 text-sm text-muted-foreground">
        <p>
          {t("people.contracts.createdOn")} {formatShortDate(contract.createdAt.slice(0, 10))}
        </p>
        {contract.updatedAt !== contract.createdAt ? (
          <p>
            {t("people.contracts.updatedOn")} {formatShortDate(contract.updatedAt.slice(0, 10))}
          </p>
        ) : null}
      </div>
    </section>
  );
}