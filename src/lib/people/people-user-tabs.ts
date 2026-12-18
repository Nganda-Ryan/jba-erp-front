export type PeopleUserTabId = "profile" | "onboarding" | "hr";

export function parsePeopleUserTab(
  raw: string | null,
  canViewOnboarding: boolean,
  canViewHr: boolean,
): PeopleUserTabId {
  if (raw === "onboarding" && canViewOnboarding) return "onboarding";
  if (raw === "hr" && canViewHr) return "hr";
  return "profile";
}
