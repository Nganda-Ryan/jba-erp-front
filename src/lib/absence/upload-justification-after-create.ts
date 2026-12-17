import { uploadAbsenceJustificationAction } from "@/actions/absences.actions";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";
import type { AbsenceDto } from "@/types/dto/absence/absences.dto";

import { isAllowedAbsenceJustificationFile } from "./justification-file";

export async function uploadAbsenceJustificationAfterCreate(
  absenceId: string,
  file: File,
): Promise<ApiResponse<AbsenceDto>> {
  if (!isAllowedAbsenceJustificationFile(file)) {
    return {
      error: true,
      code: ErrorCode.VALIDATION_ERROR,
      detail: "INVALID_FILE",
      data: null,
    };
  }
  const formData = new FormData();
  formData.append("document", file);
  return uploadAbsenceJustificationAction(absenceId, formData);
}