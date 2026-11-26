import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface ContentLayoutProps {
  /** Titre principal du layout */
  title?: string;
  /** AJOUT: Icône optionnelle à afficher à gauche du titre */
  icon?: ReactNode;
  /** Description optionnelle sous le titre */
  description?: string | ReactNode;
  /** Actions à afficher dans le header (boutons, etc.) */
  actions?: ReactNode;
  /** Contenu principal du layout */
  children: ReactNode;
  /** Classes CSS personnalisées pour le conteneur principal */
  className?: string;
  /** Classes CSS personnalisées pour la card */
  cardClassName?: string;
  /** Classes CSS personnalisées pour le header de la card */
  headerClassName?: string;
  /** Classes CSS personnalisées pour le contenu de la card */
  contentClassName?: string;
}

const ContentLayout: React.FC<ContentLayoutProps> = ({
  title,
  icon, // AJOUT: Récupération de la nouvelle prop
  description,
  actions,
  children,
  className,
  cardClassName,
  headerClassName,
  contentClassName,
}) => {
  return (
    <div className={cn("", className)}>
      <Card className={cn("w-full pb-1 pt-0 overflow-hidden gap-0", cardClassName)}>
        {(title || icon || description || actions) && (
          <CardHeader className={cn(
            "flex flex-col justify-between space-y-0 border-b border-border bg-muted/40 p-3 py-2 md:flex-row md:items-center",
            headerClassName
          )}>
            <div className="flex flex-1 items-start gap-0">
              {icon}
              
              <div>
                {title && <h1 className="text-lg font-bold tracking-tight">{title}</h1>}
                {description && (
                  <div className="text-sm text-muted-foreground">{description}</div>
                )}
              </div>
            </div>
            
            {actions && (
              <div className="flex items-center gap-2 md:ml-4 w-full md:w-auto"> {/* ml-4 pour l'espacement */}
                {actions}
              </div>
            )}
          </CardHeader>
        )}

        <CardContent className={cn("p-2 md:p-3", contentClassName)}>
          {children}
        </CardContent>
      </Card>
    </div>
  );
};

export default ContentLayout;