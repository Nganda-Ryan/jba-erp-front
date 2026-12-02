"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { ROLE } from "@/lib/rbac/roles";
import {
  closeAccessReviewCampaign,
  getAccessReviewItems,
  getCurrentAccessReview,
  patchAccessReviewItem,
} from "@/services/access/access-reviews.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  AccessReviewCampaignDto,
  AccessReviewItemDto,
} from "@/services/access/access-reviews.service";

const ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT, ROLE.ASS_ADMIN] as const;

export async function getCurrentAccessReviewAction(): Promise<
  ApiResponse<AccessReviewCampaignDto | null>
> {
  await requireSomeRole(ROLES);
  return handleApi(() => getCurrentAccessReview());
}

export async function getAccessReviewItemsAction(
  campaignId: string,
): Promise<ApiResponse<AccessReviewItemDto[]>> {
  await requireSomeRole(ROLES);
  return handleApi(() => getAccessReviewItems(campaignId));
}

export async function patchAccessReviewItemAction(
  id: string,
  body: {
    status?: string;
    comment?: string | null;
    revokedAssignmentIds?: string[];
  },
): Promise<ApiResponse<AccessReviewItemDto>> {
  await requireSomeRole(ROLES);
  return handleApi(() => patchAccessReviewItem(id, body));
}

export async function closeAccessReviewCampaignAction(
  campaignId: string,
): Promise<ApiResponse<AccessReviewCampaignDto>> {
  await requireSomeRole(ROLES);
  return handleApi(() => closeAccessReviewCampaign(campaignId));
}