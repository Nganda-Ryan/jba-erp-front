import Link from "next/link";

import { JbaWordmark } from "@/components/features/marketing/JbaWordmark";
import { MarketingBleedRule } from "@/components/features/marketing/marketing-frame";
import { FOOTER } from "@/components/features/marketing/marketing-content";

export function MarketingFooter() {
  return (
    <footer className="relative bg-gray-50 dark:bg-gray-950">
      <MarketingBleedRule position="top" />
      <div className="grid gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex" aria-label="JBA Digital, accueil">
            <JbaWordmark />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-gray-600 dark:text-gray-400">
            {FOOTER.tagline}
          </p>
        </div>
        {FOOTER.columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {column.title}
            </h3>
            <ul className="mt-4 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith("#") ? (
                    <a
                      href={link.href}
                      className="text-sm text-gray-600 hover:text-jba-orange dark:text-gray-400"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-gray-600 hover:text-jba-orange dark:text-gray-400"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="relative">
        <MarketingBleedRule position="top" />
        <p className="px-4 py-6 text-xs text-gray-500 sm:px-6">{FOOTER.legal}</p>
      </div>
    </footer>
  );
}
