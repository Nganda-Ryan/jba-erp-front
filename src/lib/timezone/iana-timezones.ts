export const DEFAULT_IANA_TIMEZONE = "Africa/Douala";

export function listIanaTimeZones(): string[] {
  if (
    typeof Intl !== "undefined" &&
    typeof Intl.supportedValuesOf === "function"
  ) {
    return Intl.supportedValuesOf("timeZone");
  }
  return [
    DEFAULT_IANA_TIMEZONE,
    "Europe/Paris",
    "UTC",
  ];
}