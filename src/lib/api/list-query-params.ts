/** Drops undefined entries before Axios or server-action serialization. */
export function compactQueryParams(
  params: Record<string, string | number | boolean | undefined>,
): Record<string, string | number | boolean> {
  const compact: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) compact[key] = value;
  }
  return compact;
}