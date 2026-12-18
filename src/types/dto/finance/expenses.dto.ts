import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export type ExpenseKindDto = "ALREADY_PAID" | "TO_PAY";

export type ExpenseStatusDto =
  | "DRAFT"
  | "SUBMITTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "ACCEPTED";

export const EXPENSE_KINDS: readonly ExpenseKindDto[] = [
  "ALREADY_PAID",
  "TO_PAY",
];

export const EXPENSE_STATUSES: readonly ExpenseStatusDto[] = [
  "DRAFT",
  "SUBMITTED",
  "IN_PROGRESS",
  "COMPLETED",
  "ACCEPTED",
];

export type ExpenseAbilitiesDto = {
  canEdit: boolean;
  canDelete: boolean;
  canSubmit: boolean;
  canDisburse: boolean;
  canComplete: boolean;
  canAccept: boolean;
  canManageAttachments: boolean;
};

export type ExpenseDto = {
  id: string;
  kind: ExpenseKindDto;
  status: ExpenseStatusDto;
  cashoutTypeId: string;
  cashoutTypeCode: string;
  cashoutTypeName: string;
  label: string;
  amount: number;
  expenseDate: string;
  createdByUserId: string;
  createdByName: string | null;
  submittedAt: string | null;
  disbursedAt: string | null;
  completedAt: string | null;
  acceptedAt: string | null;
  attachmentCount: number;
  createdAt: string;
  updatedAt: string;
  abilities: ExpenseAbilitiesDto;
};

export type ExpenseListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "createdAt" | "expenseDate" | "amount" | "label";
  kind?: ExpenseKindDto;
  status?: ExpenseStatusDto;
  q?: string;
};

export type ExpenseListResponseDto = {
  items: ExpenseDto[];
  meta: PaginationMetaDto;
};

export type CreateExpenseBodyDto = {
  kind: ExpenseKindDto;
  cashoutTypeId: string;
  label: string;
  amount: number;
  expenseDate: string;
};

export type PatchExpenseBodyDto = {
  cashoutTypeId?: string;
  label?: string;
  amount?: number;
  expenseDate?: string;
};
