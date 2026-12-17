"use client";

import { useState } from "react";
import { ClipboardCheck, Send, User, Wallet } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav, type QueryTab } from "@/components/common/QueryTabNav";
import { MeTelegramSection } from "@/components/features/me/MeTelegramSection";
import { DrawerDesignateInterim } from "@/components/features/people/DrawerDesignateInterim";
import { DrawerUserAccountForm } from "@/components/features/people/DrawerUserAccountForm";
import { DrawerUserProfileForm } from "@/components/features/people/DrawerUserProfileForm";
import { PeopleContractsTab } from "@/components/features/people/contracts/PeopleContractsTab";
import { PeopleInterimCard } from "@/components/features/people/PeopleInterimCard";
import { PeopleOnboardingTab } from "@/components/features/people/PeopleOnboardingTab";
import { PeopleUserProfileTab } from "@/components/features/people/PeopleUserProfileTab";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { UserProfileHeader } from "@/components/features/people/UserProfileHeader";
import { useHasPermission, usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { usePeopleUserOrg } from "@/hooks/usePeopleUserOrg";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { parsePeopleUserTab } from "@/lib/people/people-user-tabs";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { cn } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";

export default function PeopleUserPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const userId = typeof params.userId === "string" ? params.userId : "";

  const userQuery = useUser(userId);
  const user = userQuery.data?.error ? null : (userQuery.data?.data ?? null);
  const denied = userQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN || userQuery.data?.code === ErrorCode.PERMISSION_DENIED;

  const org = usePeopleUserOrg(userId, user);
  const permissionsLoaded = usePermissionsLoaded();
  const canReadSalary = useHasPermission("salary:read");
  const canReadHrDossier = useHasPermission("hr.read");
  const canReadOnboarding = useHasPermission("onboarding:read");

  const [accountOpen, setAccountOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [interimOpen, setInterimOpen] = useState(false);
  const [interimRoleAssignmentId, setInterimRoleAssignmentId] = useState<string>();

  const breadcrumb = (
    <PageBreadcrumb
      pageTitle={t("people.user.pageTitle")}
      pageDescription={t("people.user.pageDescription")}
      trail={[{ label: t("people.title"), href: "/people" }]}
      onBack={() => router.push("/people")}
      titleLoading={userQuery.isPending}
    />
  );

  if (userQuery.isPending || !permissionsLoaded || session === null) {
    return (
      <div className="flex flex-col">
        {breadcrumb}
        <div className="space-y-3 py-1" role="status" aria-label={t("layout.loading")}>
          <div className="h-20 animate-pulse rounded-xl bg-muted" />
          <div className="h-10 animate-pulse rounded bg-muted" />
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-36 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (denied) {
    return (
      <div className="flex flex-col">
        {breadcrumb}
        <ProfileAccessDenied />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col">
        {breadcrumb}
        <p className="text-sm text-destructive" role="alert">
          {userQuery.data?.error
            ? getApiErrorMessage(userQuery.data, t("errors.users.profile"))
            : t("errors.users.profile")}
        </p>
      </div>
    );
  }

  const isSelf = session?.userId === user.userId;
  const canViewHr = canReadSalary || canReadHrDossier;
  const canViewOnboarding = isSelf || canReadOnboarding || canPerform(USER_SHEET_ACTION.onboardingManage, user.allowedActions ?? []);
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

  const href = `/people/${user.userId}`;
  const tabs: QueryTab[] = [
    { id: "profile", label: t("people.profile.tab"), href, icon: User },
  ];
  if (canViewOnboarding) {
    tabs.push({
      id: "onboarding",
      label: t("people.user.tab.onboarding"),
      href: `${href}?tab=onboarding`,
      icon: ClipboardCheck,
    });
  }
  if (canViewHr) {
    tabs.push({
      id: "hr",
      label: t("people.user.tab.hr"),
      href: `${href}?tab=hr`,
      icon: Wallet,
    });
  }
  if (isSelf) {
    tabs.push({
      id: "telegram",
      label: t("me.tab.telegram"),
      href: `${href}?tab=telegram`,
      icon: Send,
    });
  }

  function openInterimDrawer(roleAssignmentId?: string) {
    setInterimRoleAssignmentId(roleAssignmentId);
    setInterimOpen(true);
  }

  return (
    <div className={cn("flex flex-col gap-2 py-1", activeTab === "onboarding" && "min-h-0 flex-1")}>
      <UserProfileHeader
        user={user}
        poleLabel={org.poleName}
        departmentLabel={org.departmentName}
        canOpenProfileForm={Boolean(org.profile)}
        onEditAccount={() => setAccountOpen(true)}
        onEditProfile={() => setProfileOpen(true)}
        onDesignateInterim={canDesignateInterim ? () => openInterimDrawer() : undefined}
      />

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
            onDesignateInterim={canDesignateInterim ? openInterimDrawer : undefined}
          />
          {canDesignateInterim || user.isPoleLead ? (
            <div className="mt-4">
              <PeopleInterimCard
                fromUserId={user.userId}
                onDesignate={canDesignateInterim ? () => openInterimDrawer() : undefined}
              />
            </div>
          ) : null}
        </>
      ) : null}
      {activeTab === "onboarding" ? (
        <PeopleOnboardingTab user={user} className="min-h-0 flex-1" />
      ) : null}
      {activeTab === "hr" ? <PeopleContractsTab userId={user.userId} /> : null}
      {activeTab === "telegram" && session ? <MeTelegramSection me={session} /> : null}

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
