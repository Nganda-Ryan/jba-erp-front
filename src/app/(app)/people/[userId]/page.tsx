"use client";

import { useState } from "react";
import { ClipboardCheck, User, Wallet } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav, type QueryTab } from "@/components/common/QueryTabNav";
import { DrawerDesignateInterim } from "@/components/features/people/DrawerDesignateInterim";
import { DrawerUserAccountForm } from "@/components/features/people/DrawerUserAccountForm";
import { DrawerUserProfileForm } from "@/components/features/people/DrawerUserProfileForm";
import { PeopleContractsTab } from "@/components/features/people/contracts/PeopleContractsTab";
import { PeopleInterimCard } from "@/components/features/people/PeopleInterimCard";
import { PeopleOnboardingTab } from "@/components/features/people/PeopleOnboardingTab";
import { PeopleUserPageSkeleton } from "@/components/features/people/PeopleUserPageSkeleton";
import { PeopleUserProfileTab } from "@/components/features/people/PeopleUserProfileTab";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { UserProfileHeader } from "@/components/features/people/UserProfileHeader";
import { useCanAccess } from "@/hooks/useCan";
import { usePeopleUserAbilities } from "@/hooks/usePeopleUserAbilities";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { cn } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";

export default function PeopleUserPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const userId = typeof params.userId === "string" ? params.userId : "";

  const access = useCanAccess(CATALOG_PERMISSION.usersRead, userId);
  const userQuery = useUser(userId, access.loaded && access.allowed);
  const user = userQuery.data?.error ? null : (userQuery.data?.data ?? null);
  const denied = userQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN || userQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const abilities = usePeopleUserAbilities(user, session);

  const [accountOpen, setAccountOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [interimOpen, setInterimOpen] = useState(false);
  const [interimRoleAssignmentId, setInterimRoleAssignmentId] = useState<string>();

  const isLoading = !access.loaded || (access.allowed && userQuery.isPending);
  const isForbidden = !access.allowed || denied;
  const tab = searchParams.get("tab");
  const activeTab =
    tab === "onboarding" && abilities.canViewOnboarding
      ? "onboarding"
      : tab === "hr" && abilities.canViewHr
        ? "hr"
        : "profile";

  const href = user ? `/people/${user.userId}` : "";
  const tabs: QueryTab[] = user
    ? [{ id: "profile", label: t("people.profile.tab"), href, icon: User }]
    : [];
  if (user && abilities.canViewOnboarding) {
    tabs.push({
      id: "onboarding",
      label: t("people.user.tab.onboarding"),
      href: `${href}?tab=onboarding`,
      icon: ClipboardCheck,
    });
  }
  if (user && abilities.canViewHr) {
    tabs.push({
      id: "hr",
      label: t("people.user.tab.hr"),
      href: `${href}?tab=hr`,
      icon: Wallet,
    });
  }

  const orgProfile =
    user?.org.scheduleProfileId != null
      ? {
          userId: user.userId,
          poleId: user.org.poleId,
          scheduleProfileId: user.org.scheduleProfileId,
          remoteSuspendedUntil: user.org.remoteSuspendedUntil,
          onboardingCompletedAt: user.org.onboardingCompletedAt ?? null,
        }
      : null;

  function openInterimDrawer(roleAssignmentId?: string) {
    setInterimRoleAssignmentId(roleAssignmentId);
    setInterimOpen(true);
  }

  return (
    <div
      className={cn(
        "flex flex-col",
        user && "gap-2 py-1",
        user && activeTab === "onboarding" && "min-h-0 flex-1",
      )}
    >
      <PageBreadcrumb
        pageTitle={t("people.user.pageTitle")}
        pageDescription={t("people.user.pageDescription")}
        trail={[{ label: t("people.title"), href: "/people" }]}
        onBack={() => router.push("/people")}
        titleLoading={userQuery.isPending}
      />

      <Guard
        loaded={!isLoading}
        allowed={!isForbidden}
        loading={<PeopleUserPageSkeleton />}
        fallback={<ProfileAccessDenied />}
      >
        {!user ? (
          <p className="text-sm text-destructive" role="alert">
            {userQuery.data?.error
              ? getApiErrorMessage(userQuery.data, t("errors.users.profile"))
              : t("errors.users.profile")}
          </p>
        ) : (
          <>
            <UserProfileHeader
              user={user}
              poleLabel={user.org.poleName}
              departmentLabel={user.org.departmentName ?? null}
              canOpenProfileForm={Boolean(orgProfile)}
              canEditAccount={abilities.canEditAccount}
              canEditProfile={abilities.canEditProfile}
              canToggleStatus={abilities.canToggleStatus}
              onEditAccount={() => setAccountOpen(true)}
              onEditProfile={() => setProfileOpen(true)}
              onDesignateInterim={
                abilities.canDesignateInterim ? () => openInterimDrawer() : undefined
              }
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
                  canEditAccount={abilities.canEditAccount}
                  canEditProfile={abilities.canEditProfile}
                  canViewRoleAssignments={abilities.canViewRoleAssignments}
                  canAssignRoles={abilities.canAssignRoles}
                  isSelf={abilities.isSelf}
                  canDesignateInterim={abilities.canDesignateInterim}
                  onEditAccount={() => setAccountOpen(true)}
                  onEditProfile={() => setProfileOpen(true)}
                  onDesignateInterim={
                    abilities.canDesignateInterim ? openInterimDrawer : undefined
                  }
                />
                {abilities.canShowInterim ? (
                  <div className="mt-4">
                    <PeopleInterimCard
                      fromUserId={user.userId}
                      onDesignate={
                        abilities.canDesignateInterim ? () => openInterimDrawer() : undefined
                      }
                    />
                  </div>
                ) : null}
              </>
            ) : null}
            {activeTab === "onboarding" ? (
              <PeopleOnboardingTab user={user} className="min-h-0 flex-1" />
            ) : null}
            {activeTab === "hr" ? <PeopleContractsTab userId={user.userId} /> : null}

            {abilities.canEditAccount ? (
              <DrawerUserAccountForm
                key={user.userId}
                open={accountOpen}
                user={user}
                onOpenChange={setAccountOpen}
                onSaved={() => setAccountOpen(false)}
              />
            ) : null}
            {abilities.canDesignateInterim ? (
              <DrawerDesignateInterim
                key={`${user.userId}-${interimRoleAssignmentId ?? "auto"}`}
                open={interimOpen}
                user={user}
                roleAssignmentId={interimRoleAssignmentId}
                onOpenChange={setInterimOpen}
              />
            ) : null}
            {orgProfile && abilities.canEditProfile ? (
              <DrawerUserProfileForm
                open={profileOpen}
                userId={user.userId}
                profile={orgProfile}
                poleLabel={user.org.poleName}
                departmentLabel={user.org.departmentName ?? null}
                scheduleLabel={user.org.scheduleName ?? null}
                onOpenChange={setProfileOpen}
                onSaved={() => setProfileOpen(false)}
              />
            ) : null}
          </>
        )}
      </Guard>
    </div>
  );
}
