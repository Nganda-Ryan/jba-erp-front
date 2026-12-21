import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export type ExpenseKindDto = "ALREADY_PAID" | "TO_PAY";

export type ExpenseDocumentStatusDto =
  | "DRAFT"
  | "SUBMITTED"
  | "RETURNED"
  | "APPROVED"
  | "IN_PROGRESS"
  | "SETTLEMENT_SUBMITTED"
  | "COMPLETED"
  | "ACCEPTED";

export type ExpenseLineStatusDto =
  | "DRAFT"
  | "SUBMITTED"
  | "RETURNED"
  | "ACCEPTED"
  | "IN_PROGRESS";

export const EXPENSE_KINDS: readonly ExpenseKindDto[] = [
  "ALREADY_PAID",
  "TO_PAY",
];

export const EXPENSE_DOCUMENT_STATUSES: readonly ExpenseDocumentStatusDto[] = [
  "DRAFT",
  "SUBMITTED",
  "RETURNED",
  "APPROVED",
  "IN_PROGRESS",
  "SETTLEMENT_SUBMITTED",
  "COMPLETED",
  "ACCEPTED",
];

export type ExpenseLineAbilitiesDto = {
  canEdit: boolean;
  canDelete: boolean;
  canAccept: boolean;
  canReturn: boolean;
  canManageAttachments: boolean;
};

export type ExpenseDocumentAbilitiesDto = {
  canEdit: boolean;
  canDelete: boolean;
  canAddLine: boolean;
  canSubmit: boolean;
  canRecall: boolean;
  canDisburse: boolean;
  canSubmitSettlement: boolean;
  canSettle: boolean;
  canManageAttachments: boolean;
};

export type ExpenseDto = {
  id: string;
  documentId: string;
  status: ExpenseLineStatusDto;
  cashoutTypeId: string;
  cashoutTypeCode: string;
  cashoutTypeName: string;
  label: string;
  description: string | null;
  quotedAmount: number;
  actualAmount: number | null;
  expenseDate: string;
  returnReason: string | null;
  reviewedAt: string | null;
  attachmentCount: number;
  createdAt: string;
  updatedAt: string;
  abilities: ExpenseLineAbilitiesDto;
};

export type ExpenseDocumentDto = {
  id: string;
  kind: ExpenseKindDto;
  status: ExpenseDocumentStatusDto;
  title: string;
  reference: string;
  createdByUserId: string;
  createdByName: string | null;
  quotedTotal: number;
  actualTotal: number;
  lineCount: number;
  disbursedAmount: number | null;
  settlementDelta: number | null;
  submittedAt: string | null;
  returnedAt: string | null;
  approvedAt: string | null;
  disbursedAt: string | null;
  settlementSubmittedAt: string | null;
  completedAt: string | null;
  settledAt: string | null;
  acceptedAt: string | null;
  attachmentCount: number;
  createdAt: string;
  updatedAt: string;
  abilities: ExpenseDocumentAbilitiesDto;
};

export type ExpenseDocumentDetailDto = ExpenseDocumentDto & {
  expenses: ExpenseDto[];
};

export type ExpenseDocumentListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "createdAt" | "title" | "reference" | "quotedTotal";
  kind?: ExpenseKindDto;
  status?: ExpenseDocumentStatusDto;
  q?: string;
};

export type ExpenseDocumentListResponseDto = {
  items: ExpenseDocumentDto[];
  meta: PaginationMetaDto;
};

export type CreateExpenseDocumentBodyDto = {
  kind: ExpenseKindDto;
  title: string;
};

export type PatchExpenseDocumentBodyDto = {
  title: string;
};

export type CreateExpenseBodyDto = {
  cashoutTypeId: string;
  label: string;
  description?: string;
  quotedAmount: number;
  expenseDate: string;
  actualAmount?: number;
};

export type PatchExpenseBodyDto = {
  cashoutTypeId?: string;
  label?: string;
  description?: string | null;
  quotedAmount?: number;
  actualAmount?: number;
  expenseDate?: string;
};

export type ReturnExpenseBodyDto = {
  reason: string;
};
