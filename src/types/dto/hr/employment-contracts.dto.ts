export type EmploymentContractStatusDto = "DRAFT" | "ACTIVE" | "SUSPENDED" | "TERMINATED";
export type EmploymentContractTypeDto =
  | "CDI"
  | "CDD"
  | "STAGE"
  | "FREELANCE"
  | "APPRENTISSAGE";

export type EmploymentContractDto = {
  id: string;
  userId: string;
  contractType: EmploymentContractTypeDto;
  status: EmploymentContractStatusDto;
  startDate: string;
  endDate: string | null;
  baseSalary?: number;
  allowanceAmount?: number;
  hourlyRate?: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateEmploymentContractBodyDto = {
  contractType: EmploymentContractTypeDto;
  status?: EmploymentContractStatusDto;
  startDate: string;
  endDate?: string | null;
  baseSalary?: number;
  allowanceAmount?: number;
  hourlyRate?: number;
};

export type PatchEmploymentContractBodyDto = {
  contractType?: EmploymentContractTypeDto;
  status?: EmploymentContractStatusDto;
  startDate?: string;
  endDate?: string | null;
  baseSalary?: number | null;
  allowanceAmount?: number | null;
  hourlyRate?: number | null;
};

export type TerminateEmploymentContractBodyDto = {
  endDate: string;
};