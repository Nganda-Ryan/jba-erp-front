"use client";

import { useSearchParams } from "next/navigation";

import { PeopleUserProfileTab } from "@/components/features/people/PeopleUserProfileTab";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";

export function PeopleUserClient({ userId }: { userId: string }) {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "profile";
  const userQuery = useUser(userId);
  const user = userQuery.data?.error ? null : userQuery.data?.data;

  if (userQuery.isPending) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (!user) {
    const code = userQuery.data?.code;
    if (code === ErrorCode.RESOURCE_FORBIDDEN || code === ErrorCode.PERMISSION_DENIED) {
      return <ProfileAccessDenied />;
    }
    return (
      <p className="text-sm text-destructive" role="alert">
        {userQuery.data?.error
          ? getApiErrorMessage(userQuery.data, t("errors.users.profile"))
          : t("errors.users.profile")}
      </p>
    );
  }

  if (tab !== "profile") {
    return (
      <p className="text-sm text-muted-foreground">{t("people.profile.tabSoon")}</p>
    );
  }

  return (
    <Tabs value="profile">
      <TabsList variant="line">
        <TabsTrigger value="profile">{t("people.profile.tab")}</TabsTrigger>
      </TabsList>
      <TabsContent value="profile" className="mt-3">
        <PeopleUserProfileTab user={user} />
      </TabsContent>
    </Tabs>
  );
}