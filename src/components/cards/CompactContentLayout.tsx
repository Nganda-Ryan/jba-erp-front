"use client";

import React, { ReactNode, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface CustomCardsProps {
  title?: string;
  icon?: ReactNode;
  description?: string | ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  cardClassName?: string;
  headerClassName?: string;
  contentClassName?: string;
  /**
   * Repli du contenu.
   * - `null` (défaut) : pas de bouton, contenu toujours visible
   * - `true` : fermé (replié)
   * - `false` : ouvert (déplié)
   */
  folded?: boolean | null;
  /** Callback déclenché lors du dépliage (ex. chargement de données) */
  onExpand?: () => void;
}

const CompactContentLayout: React.FC<CustomCardsProps> = ({
  title,
  icon,
  description,
  actions,
  children,
  className,
  cardClassName,
  headerClassName,
  contentClassName,
  folded = null,
  onExpand,
}) => {
  const isFoldable = folded !== null;
  const [isExpanded, setIsExpanded] = useState(() => folded === false);

  const showHeader = Boolean(title || icon || description || actions || isFoldable);

  const handleOpenChange = (open: boolean) => {
    setIsExpanded(open);
    if (open) {
      onExpand?.();
    }
  };

  const header = showHeader && (
    <CardHeader
      className={cn(
        "flex flex-row items-center justify-between gap-3 space-y-0 bg-muted/40 px-3 py-3 dark:bg-muted/20 md:px-4",
        isFoldable && !isExpanded ? "border-b-0" : "border-b border-border [.border-b]:pb-3",
        headerClassName
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {icon && <div className="shrink-0 scale-90 text-muted-foreground">{icon}</div>}

        <div className="flex min-w-0 flex-col gap-0.5 leading-tight">
          {title && (
            <h3 className="font-semibold tracking-tight text-foreground">
              {title}
            </h3>
          )}
          {description ? (
            <div className="text-xs text-muted-foreground">{description}</div>
          ) : null}
        </div>
      </div>

      {(actions || isFoldable) && (
        <div className="flex shrink-0 items-center justify-end gap-1.5 self-center">
          {actions}
          {isFoldable && (
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 shrink-0 p-0"
                aria-expanded={isExpanded}
                aria-label={isExpanded ? 'Replier la section' : 'Déplier la section'}
              >
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
          )}
        </div>
      )}
    </CardHeader>
  );

  const content = (
    <CardContent className={cn("px-3 md:px-3 pb-2.5", contentClassName)}>
      {children}
    </CardContent>
  );

  if (isFoldable) {
    return (
      <div className={cn("", className)}>
        <Collapsible open={isExpanded} onOpenChange={handleOpenChange}>
          <Card
            className={cn(
              "w-full pt-0 overflow-hidden",
              isExpanded ? "gap-3 pb-1" : "gap-0 pb-0",
              cardClassName
            )}
          >
            {header}
            <CollapsibleContent className="data-[state=closed]:hidden">{content}</CollapsibleContent>
          </Card>
        </Collapsible>
      </div>
    );
  }

  return (
    <div className={cn("", className)}>
      <Card className={cn("w-full pb-1 pt-0 overflow-hidden gap-3", cardClassName)}>
        {header}
        {content}
      </Card>
    </div>
  );
};

export default CompactContentLayout;
