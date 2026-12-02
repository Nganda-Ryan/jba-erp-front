"use client";

import { useSearchParams } from "next/navigation";

import { MeTelegramCard } from "@/components/features/me/MeTelegramCard";
import { PeopleHrConfidentialCard } from "@/components/features/people/PeopleHrConfidentialCard";
import { PeopleOnboardingTab } from "@/components/features/people/PeopleOnboardingTab";
import { PeopleUserProfileTab } from "@/components/features/people/PeopleUserProfileTab";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHasPermission } from "@/hooks/useMyPermissions";
import { useUser } from "@/hooks/useUsers";
import { useSessionUser } from "@/store/sessionUserStore";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";

export function PeopleUserClient({ userId }: { userId: string }) {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "profile";
  const session = useSessionUser();
  const canViewHr = useHasPermission("salary:read");
  const isSelf = session?.userId === userId;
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

  const activeTab =
    tab === "onboarding" || tab === "hr" || tab === "telegram" ? tab : "profile";

  return (
    <Tabs value={activeTab}>
      <TabsList variant="line">
        <TabsTrigger value="profile">{t("people.profile.tab")}</TabsTrigger>
        <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
        {canViewHr ? <TabsTrigger value="hr">Dossier RH</TabsTrigger> : null}
        {isSelf ? <TabsTrigger value="telegram">Telegram</TabsTrigger> : null}
      </TabsList>
      <TabsContent value="profile" className="mt-3">
        <PeopleUserProfileTab user={user} />
      </TabsContent>
      <TabsContent value="onboarding" className="mt-3">
        <PeopleOnboardingTab user={user} />
      </TabsContent>
      {canViewHr ? (
        <TabsContent value="hr" className="mt-3">
          <PeopleHrConfidentialCard userId={user.userId} />
        </TabsContent>
      ) : null}
      {isSelf ? (
        <TabsContent value="telegram" className="mt-3">
          <MeTelegramCard />
        </TabsContent>
      ) : null}
    </Tabs>
  );
}