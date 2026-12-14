export type PeopleUserTabId = "profile" | "onboarding" | "hr" | "telegram";

export function parsePeopleUserTab(
  raw: string | null,
  canViewOnboarding: boolean,
  canViewHr: boolean,
  isSelf: boolean,
): PeopleUserTabId {
  if (raw === "onboarding" && canViewOnboarding) return "onboarding";
  if (raw === "hr" && canViewHr) return "hr";
  if (raw === "telegram" && isSelf) return "telegram";
  return "profile";
}
