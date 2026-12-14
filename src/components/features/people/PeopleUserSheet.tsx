"use client";

import { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ClipboardCheck, Send, User, Wallet } from "lucide-react";

import { QueryTabNav, type QueryTab } from "@/components/common/QueryTabNav";
import { MeTelegramSection } from "@/components/features/me/MeTelegramSection";
import { DrawerDesignateInterim } from "@/components/features/people/DrawerDesignateInterim";
import { DrawerUserAccountForm } from "@/components/features/people/DrawerUserAccountForm";
import { DrawerUserProfileForm } from "@/components/features/people/DrawerUserProfileForm";
import { PeopleContractsTab } from "@/components/features/people/contracts/PeopleContractsTab";
import { PeopleInterimCard } from "@/components/features/people/PeopleInterimCard";
import { PeopleOnboardingTab } from "@/components/features/people/PeopleOnboardingTab";
import { PeopleUserProfileTab } from "@/components/features/people/PeopleUserProfileTab";
import { UserProfileHeader } from "@/components/features/people/UserProfileHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { useHasPermission } from "@/hooks/useMyPermissions";
import { useMe } from "@/hooks/useMe";
import { usePeopleUserOrg } from "@/hooks/usePeopleUserOrg";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { cn } from "@/lib/utils";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { parsePeopleUserTab } from "@/lib/people/people-user-tabs";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { useSessionUser } from "@/store/sessionUserStore";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

function sheetTabs(input: {
  userId: string;
  canViewOnboarding: boolean;
  canViewHr: boolean;
  isSelf: boolean;
}): QueryTab[] {
  const href = `/people/${input.userId}`;
  const tabs: QueryTab[] = [
    { id: "profile", label: t("people.profile.tab"), href, icon: User },
  ];
  if (input.canViewOnboarding) {
    tabs.push({
      id: "onboarding",
      label: t("people.user.tab.onboarding"),
      href: `${href}?tab=onboarding`,
      icon: ClipboardCheck,
    });
  }
  if (input.canViewHr) {
    tabs.push({
      id: "hr",
      label: t("people.user.tab.hr"),
      href: `${href}?tab=hr`,
      icon: Wallet,
    });
  }
  if (input.isSelf) {
    tabs.push({
      id: "telegram",
      label: t("me.tab.telegram"),
      href: `${href}?tab=telegram`,
      icon: Send,
    });
  }
  return tabs;
}

export function PeopleUserSheet({ user }: { user: UserResponseDto }) {
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const isSelf = session?.userId === user.userId;
  const canReadSalary = useHasPermission("salary:read");
  const canReadHrDossier = useHasPermission("hr.read");
  const canViewHr = canReadSalary || canReadHrDossier;
  const canViewOnboardingCatalogue = useHasPermission("onboarding:read");
  const canManageOnboarding = canPerform(
    USER_SHEET_ACTION.onboardingManage,
    user.allowedActions ?? [],
  );
  const canViewOnboarding =
    isSelf || canViewOnboardingCatalogue || canManageOnboarding;
  const canDesignateInterim = canPerform(
    USER_SHEET_ACTION.delegationCreate,
    user.allowedActions ?? [],
  );
  const activeTab = parsePeopleUserTab(
    searchParams.get("tab"),
    canViewOnboarding,
    canViewHr,
    isSelf,
  );
  const tabs = sheetTabs({
    userId: user.userId,
    canViewOnboarding,
    canViewHr,
    isSelf,
  });
  const org = usePeopleUserOrg(user);
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [interimOpen, setInterimOpen] = useState(false);
  const [interimRoleAssignmentId, setInterimRoleAssignmentId] = useState<
    string | undefined
  >(undefined);
  const showInterimPanel =
    canDesignateInterim ||
    user.isLead ||
    (user.ledUsers?.length ?? 0) > 0;
  const openInterimDrawer = useCallback((roleAssignmentId?: string) => {
    setInterimRoleAssignmentId(roleAssignmentId);
    setInterimOpen(true);
  }, []);
  const fillHeight = activeTab === "onboarding";

  return (
    <div className={cn("flex flex-col gap-2 py-1", fillHeight && "min-h-0 flex-1")}>
      <UserProfileHeader
        user={user}
        poleLabel={org.poleName}
        departmentLabel={org.departmentName}
        canOpenProfileForm={Boolean(org.profile)}
        onEditAccount={() => setAccountOpen(true)}
        onEditProfile={() => setProfileOpen(true)}
        onDesignateInterim={
          canDesignateInterim ? () => openInterimDrawer() : undefined
        }
      />

      <>
        <QueryTabNav
          variant="detail"
          ariaLabel={t("people.user.tabs.nav")}
          activeId={activeTab}
          tabs={tabs}
        />

        {activeTab === "profile" ? (
          <>
            <PeopleUserProfileTab
              user={user}
              org={org}
              onEditAccount={() => setAccountOpen(true)}
              onEditProfile={() => setProfileOpen(true)}
              onDesignateInterim={
                canDesignateInterim ? openInterimDrawer : undefined
              }
            />
            {showInterimPanel ? (
              <div className="mt-4">
                <PeopleInterimCard
                  fromUserId={user.userId}
                  onDesignate={
                    canDesignateInterim ? () => openInterimDrawer() : undefined
                  }
                />
              </div>
            ) : null}
          </>
        ) : null}
        {activeTab === "onboarding" ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <PeopleOnboardingTab user={user} className="min-h-0 flex-1" />
          </div>
        ) : null}
        {activeTab === "hr" ? (
          <div className="">
            <PeopleContractsTab userId={user.userId} />
          </div>
        ) : null}
        {activeTab === "telegram" ? (
          <div className="">
            <PeopleSelfTelegramTab />
          </div>
        ) : null}
      </>

      <DrawerUserAccountForm
        key={user.userId}
        open={accountOpen}
        user={user}
        onOpenChange={setAccountOpen}
        onSaved={() => setAccountOpen(false)}
      />
      <DrawerDesignateInterim
        key={`${user.userId}-${interimRoleAssignmentId ?? "auto"}`}
        open={interimOpen}
        user={user}
        roleAssignmentId={interimRoleAssignmentId}
        onOpenChange={setInterimOpen}
      />
      {org.profile ? (
        <DrawerUserProfileForm
          open={profileOpen}
          userId={user.userId}
          profile={org.profile}
          onOpenChange={setProfileOpen}
          onSaved={() => setProfileOpen(false)}
        />
      ) : null}
    </div>
  );
}

function PeopleSelfTelegramTab() {
  const meQuery = useMe();
  const me = meQuery.data?.error ? null : meQuery.data?.data;
  if (meQuery.isPending) {
    return <Skeleton className="h-32 w-full rounded-lg" />;
  }
  if (!me) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {meQuery.data?.error
          ? getApiErrorMessage(meQuery.data, t("me.loadError"))
          : t("me.loadError")}
      </p>
    );
  }
  return <MeTelegramSection me={me} />;
}
