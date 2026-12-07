import Link from "next/link";
import React, { type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export type BreadcrumbTrailItem = {
  label: string;
  href: string;
};

export type BreadcrumbTrailPlacement = "top" | "right";

interface BreadcrumbProps {
  pageTitle: string;
  pageDescription?: ReactNode;
  /** Boutons ou liens alignés à droite du titre (ex. création). */
  actions?: ReactNode;
  onBack?: () => void;
  showTrail?: boolean;
  /** Position du fil d'Ariane : au-dessus du titre ou à droite sur la même ligne. */
  trailPlacement?: BreadcrumbTrailPlacement;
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

function BreadcrumbTrail({
  homeHref,
  trail,
  pageTitle,
  placement,
}: {
  homeHref: string;
  trail: BreadcrumbTrailItem[];
  pageTitle: string;
  placement: BreadcrumbTrailPlacement;
}) {
  return (
    <nav aria-label="Fil d'Ariane" className={placement === "right" ? "max-w-full" : undefined}>
      <ol
        className={
          placement === "right"
            ? "flex flex-wrap items-center justify-end gap-1.5"
            : "flex flex-wrap items-center gap-1.5"
        }
      >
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
        <li className="text-xs font-medium text-foreground md:text-sm">{pageTitle}</li>
      </ol>
    </nav>
  );
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  pageDescription,
  actions,
  onBack,
  showTrail = true,
  trailPlacement = "right",
  homeHref = "/dashboard",
  trail = [],
}) => {
  const trailNode = showTrail ? (
    <BreadcrumbTrail
      homeHref={homeHref}
      trail={trail}
      pageTitle={pageTitle}
      placement={trailPlacement}
    />
  ) : null;

  const rightColumn =
    trailPlacement === "right" && trailNode
      ? (
          <div className="flex max-w-full shrink-0 flex-col items-end gap-2">
            {trailNode}
            {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
          </div>
        )
      : actions
        ? <div className="flex shrink-0 items-center gap-2">{actions}</div>
        : null;

  return (
    <header className="flex flex-col gap-2 md:gap-2.5">
      {trailPlacement === "top" && trailNode}

      <div className="flex flex-wrap items-start justify-between gap-3">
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
        {rightColumn}
      </div>
    </header>
  );
};

export default PageBreadcrumb;