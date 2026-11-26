"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { JbaWordmark } from "@/components/features/marketing/JbaWordmark";
import { MARKETING_NAV } from "@/components/features/marketing/marketing-content";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e6ebf1] bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="JBA Digital, accueil">
          <JbaWordmark />
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {MARKETING_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-gray-600 transition-colors hover:text-jba-orange dark:text-gray-300"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <Button asChild>
          <Link href="/login">Connexion</Link>
        </Button>
      </div>
    </header>
  );
}
