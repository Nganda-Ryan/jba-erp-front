import "server-only";

import { apiPrivate } from "@/lib/api/client";

export type AccessReviewCampaignDto = {
  id: string;
  periodKey: string;
  status: string;
  requestedAt: string;
  dueAt: string;
  closedAt: string | null;
};

export type AccessReviewRoleSnapshotDto = {
  assignmentId?: string;
  roleCode: string;
  scopeType: string;
  scopeId: string | null;
  isDelegate: boolean;
};

export type AccessReviewItemDto = {
  id: string;
  campaignId: string;
  userId: string;
  status: string;
  snapshot: {
    fullName: string;
    email: string;
    roleAssignments: AccessReviewRoleSnapshotDto[];
  };
  comment: string | null;
};

export async function getCurrentAccessReview(): Promise<AccessReviewCampaignDto | null> {
  const { data } = await apiPrivate.get<AccessReviewCampaignDto | null>(
    "api/v1/access-reviews/current",
  );
  return data;
}

export async function getAccessReviewItems(campaignId: string): Promise<AccessReviewItemDto[]> {
  const { data } = await apiPrivate.get<AccessReviewItemDto[]>(
    `api/v1/access-reviews/${campaignId}/items`,
  );
  return data;
}

export async function patchAccessReviewItem(
  id: string,
  body: {
    status?: string;
    comment?: string | null;
    revokedAssignmentIds?: string[];
  },
): Promise<AccessReviewItemDto> {
  const { data } = await apiPrivate.patch<AccessReviewItemDto>(
    `api/v1/access-reviews/items/${id}`,
    body,
  );
  return data;
}

export async function closeAccessReviewCampaign(campaignId: string): Promise<AccessReviewCampaignDto> {
  const { data } = await apiPrivate.post<AccessReviewCampaignDto>(
    `api/v1/access-reviews/${campaignId}/close`,
    { confirm: true },
  );
  return data;
}