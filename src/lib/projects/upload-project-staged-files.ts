import { uploadAttachmentAction } from "@/actions/attachments.actions";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { ApiResponse } from "@/types/api-response";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";

function logicalFileName(file: File, index: number): string {
  const stem = file.name.replace(/\.[^.]+$/, "").trim();
  const safe = stem.slice(0, 80) || `document-${index + 1}`;
  return safe;
}

/** Uploads local files after a project row exists (create drawer). */
export async function uploadProjectStagedFiles(
  projectId: string,
  files: readonly File[],
): Promise<ApiResponse<AttachmentDto[]>> {
  const uploaded: AttachmentDto[] = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index]!;
    const formData = new FormData();
    formData.append("file", file);
    const res = await uploadAttachmentAction(
      "PROJECT",
      projectId,
      logicalFileName(file, index),
      formData,
    );
    if (res.error || !res.data) {
      return {
        error: true,
        code: res.code,
        detail: getApiErrorMessage(res, "Envoi du document impossible."),
        data: null,
      };
    }
    uploaded.push(res.data);
  }
  return { error: false, code: null, detail: null, data: uploaded };
}