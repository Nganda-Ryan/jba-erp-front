"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AccessReviewItemPanel } from "@/components/features/admin/access/AccessReviewItemPanel";
import {
  closeAccessReviewCampaignAction,
  getAccessReviewItemsAction,
  getCurrentAccessReviewAction,
} from "@/actions/access-reviews.actions";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";

export function AdminAccessReviewPanel() {
  const queryClient = useQueryClient();
  const campaignQuery = useQuery({
    queryKey: ["access-reviews", "current"],
    queryFn: () => getCurrentAccessReviewAction(),
    staleTime: 30_000,
  });
  const campaign = campaignQuery.data?.error ? null : campaignQuery.data?.data;
  const itemsQuery = useQuery({
    queryKey: ["access-reviews", "items", campaign?.id],
    queryFn: () => getAccessReviewItemsAction(campaign!.id),
    enabled: Boolean(campaign?.id),
    staleTime: 30_000,
  });
  const items = itemsQuery.data?.error ? [] : itemsQuery.data?.data ?? [];

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["access-reviews"] });
  }

  async function closeCampaign() {
    if (!campaign?.id) return;
    const res = await closeAccessReviewCampaignAction(campaign.id);
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Clôture impossible."));
      return;
    }
    toast.success("Campagne clôturée.");
    await refresh();
  }

  if (campaignQuery.data?.error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {getApiErrorMessage(campaignQuery.data, t("admin.access.review.loadError"))}
      </p>
    );
  }

  if (!campaign) {
    return <EmptyStatePanel message={t("admin.access.review.noCampaign")} />;
  }

  const pendingCount = items.filter((item) => item.status === "PENDING").length;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Revue mensuelle · {campaign.periodKey}</h2>
        <div className="flex gap-2">
          {pendingCount === 0 ? (
            <Button type="button" size="sm" variant="secondary" onClick={() => void closeCampaign()}>
              Clôturer la campagne
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">{pendingCount} compte(s) en attente</span>
          )}
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyStatePanel message={t("admin.access.review.noItems")} />
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <AccessReviewItemPanel key={item.id} item={item} onUpdated={() => void refresh()} />
          ))}
        </div>
      )}
    </div>
  );
}