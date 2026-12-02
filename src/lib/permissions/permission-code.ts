/** Aligns with core-api `toApiPermissionCode` / stored colon codes. */
export function toApiPermissionCode(code: string): string {
  const colon = code.indexOf(":");
  if (colon === -1) return code;
  const resource = code.slice(0, colon);
  const action = code.slice(colon + 1);
  const apiResource = resource === "competency_poles" ? "poles" : resource;
  return `${apiResource}.${action}`;
}

/** True when `held` and `requested` denote the same catalogue entry. */
export function isSamePermissionCode(held: string, requested: string): boolean {
  if (held === requested) return true;
  return toApiPermissionCode(held) === toApiPermissionCode(requested);
}