export function abacActionHref(actionCode: string): string {
  const params = new URLSearchParams({ tab: "abac", action: actionCode });
  return `/admin/access?${params.toString()}`;
}

export const ABAC_ACTIONS_LIST_HREF = "/admin/access?tab=abac";
