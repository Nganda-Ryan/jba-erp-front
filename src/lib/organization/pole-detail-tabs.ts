export type PoleDetailTab = "members" | "resources";

export function parsePoleDetailTab(value: string | null): PoleDetailTab {
  return value === "resources" ? "resources" : "members";
}