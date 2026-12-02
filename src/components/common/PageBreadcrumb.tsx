import Link from "next/link";
import React, { type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export type BreadcrumbTrailItem = {
  label: string;
  href: string;
};

interface BreadcrumbProps {
  pageTitle: string;
  pageDescription?: ReactNode;
  /** Boutons ou liens alignés à droite du titre (ex. création). */
  actions?: ReactNode;
  onBack?: () => void;
  showTrail?: boolean;
  /** Accueil pointe vers Ma Routine. */
  homeHref?: string;
  /** Segments entre Accueil et la page courante. */
  trail?: BreadcrumbTrailItem[];
}

function TrailSep() {
  return (
    <svg
      className="stroke-current"
      width="17"
      height="16"
      viewBox="0 0 17 16"
      fill="none"
      aria-hidden
    >
      <path
        d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  pageDescription,
  actions,
  onBack,
  showTrail = true,
  homeHref = "/dashboard",
  trail = [],
}) => {
  return (
    <header className="mb-3 flex flex-col gap-2 md:gap-2.5">
      {showTrail ? (
        <nav aria-label="Fil d'Ariane">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground md:text-sm"
                href={homeHref}
              >
                Accueil
                <TrailSep />
              </Link>
            </li>
            {trail.map((item) => (
              <li key={item.href}>
                <Link
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground md:text-sm"
                  href={item.href}
                >
                  {item.label}
                  <TrailSep />
                </Link>
              </li>
            ))}
            <li className="text-xs font-medium text-foreground md:text-sm">
              {pageTitle}
            </li>
          </ol>
        </nav>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {onBack ? (
            <Button
              type="button"
              onClick={onBack}
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              aria-label="Retour"
            >
              <ChevronLeft className="size-4" />
            </Button>
          ) : null}
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold leading-tight text-foreground md:text-2xl md:leading-8">
              {pageTitle}
            </h1>
            {pageDescription ? (
              <div className="mt-0.5 text-xs text-muted-foreground md:text-sm">
                {pageDescription}
              </div>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  );
};

export default PageBreadcrumb;