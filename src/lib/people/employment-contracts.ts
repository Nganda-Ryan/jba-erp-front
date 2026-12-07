import { formatShortDate } from "@/lib/utils";
import type {
  EmploymentContractDto,
  EmploymentContractStatusDto,
  EmploymentContractTypeDto,
} from "@/types/dto/hr/employment-contracts.dto";

export const EMPLOYMENT_CONTRACT_TYPE_OPTIONS: {
  value: EmploymentContractTypeDto;
  label: string;
}[] = [
  { value: "CDI", label: "CDI" },
  { value: "CDD", label: "CDD" },
  { value: "STAGE", label: "Stage" },
  { value: "FREELANCE", label: "Freelance" },
  { value: "APPRENTISSAGE", label: "Apprentissage" },
];

export function contractNeedsEndDate(type: EmploymentContractTypeDto): boolean {
  return type === "CDD" || type === "STAGE";
}

export function contractNeedsBaseSalary(type: EmploymentContractTypeDto): boolean {
  return type === "CDI" || type === "CDD";
}

export function contractTypeLabel(type: EmploymentContractTypeDto): string {
  return EMPLOYMENT_CONTRACT_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export function contractPeriodLabel(
  contract: Pick<EmploymentContractDto, "startDate" | "endDate">,
): string {
  const start = formatShortDate(contract.startDate);
  if (!contract.endDate) return `${start} – Indéterminée`;
  return `${start} – ${formatShortDate(contract.endDate)}`;
}

export function parseMoneyInput(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const amount = Number(trimmed.replace(",", "."));
  return Number.isFinite(amount) ? amount : undefined;
}

export type ContractStatusBadgeVariant = "warning" | "success" | "muted" | "info";

export function contractStatusBadgeVariant(
  status: EmploymentContractStatusDto,
): ContractStatusBadgeVariant {
  if (status === "ACTIVE") return "success";
  if (status === "SUSPENDED") return "warning";
  if (status === "TERMINATED") return "muted";
  return "info";
}
