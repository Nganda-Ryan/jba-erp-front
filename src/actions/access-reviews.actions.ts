"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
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

async function assertAccessReviewRead() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.accessReviewsRead);
}

async function assertAccessReviewWrite() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.accessReviewsWrite);
}

export async function getCurrentAccessReviewAction(): Promise<
  ApiResponse<AccessReviewCampaignDto | null>
> {
  return handleApi(async () => {
    await assertAccessReviewRead();
    return getCurrentAccessReview();
  });
}

export async function getAccessReviewItemsAction(
  campaignId: string,
): Promise<ApiResponse<AccessReviewItemDto[]>> {
  return handleApi(async () => {
    await assertAccessReviewRead();
    return getAccessReviewItems(campaignId);
  });
}

export async function patchAccessReviewItemAction(
  id: string,
  body: {
    status?: string;
    comment?: string | null;
    revokedAssignmentIds?: string[];
  },
): Promise<ApiResponse<AccessReviewItemDto>> {
  return handleApi(async () => {
    await assertAccessReviewWrite();
    return patchAccessReviewItem(id, body);
  });
}

export async function closeAccessReviewCampaignAction(
  campaignId: string,
): Promise<ApiResponse<AccessReviewCampaignDto>> {
  return handleApi(async () => {
    await assertAccessReviewWrite();
    return closeAccessReviewCampaign(campaignId);
  });
}