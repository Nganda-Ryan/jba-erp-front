"use client";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { useScheduleProfile } from "@/hooks/useScheduleProfile";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";

export function DrawerScheduleProfile({
  open,
  onOpenChange,
  scheduleProfileId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scheduleProfileId: string | null | undefined;
}) {
  const query = useScheduleProfile(
    open ? scheduleProfileId : null,
  );
  const profile = query.data?.error ? null : query.data?.data;
  const error =
    query.data?.error === true
      ? getApiErrorMessage(query.data, t("me.schedule.loading"))
      : null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        <DrawerHeader className="border-b border-border px-4">
          <DrawerTitle>{t("me.schedule.drawerTitle")}</DrawerTitle>
          <DrawerDescription>
            {profile?.name ?? t("me.schedule.loading")}
          </DrawerDescription>
        </DrawerHeader>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {query.isPending ? (
            <Skeleton className="h-32 w-full" />
          ) : error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : profile ? (
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">{t("me.schedule.work")}</dt>
                <dd>
                  {profile.workStart} – {profile.workEnd}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {t("me.schedule.lunch")}
                </dt>
                <dd>
                  {profile.lunchStart} – {profile.lunchEnd}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {t("me.schedule.presence")}
                </dt>
                <dd>{profile.presenceDeadline}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">{t("me.info.unset")}</p>
          )}
        </div>
        <DrawerFooter className="flex-row justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
