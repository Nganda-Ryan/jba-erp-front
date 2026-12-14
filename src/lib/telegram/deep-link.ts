const DEFAULT_BOT_USERNAME = "jba_hermes_notifier_bot";

/** Construit le deep link t.me à partir du jeton (jamais stocké hors mémoire locale). */
export function buildTelegramDeepLink(token: string): string {
  const raw =
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim() ||
    DEFAULT_BOT_USERNAME;
  const username = raw.replace(/^@/, "");
  return `https://t.me/${username}?start=${token}`;
}
