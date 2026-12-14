import { Forbidden } from "@/components/common/Forbidden";

export default function ForbiddenPage() {
  return (
    <Forbidden
      title="Accès refusé"
      description="Votre poste ou votre périmètre ne permet pas d’ouvrir cette page. Si vous pensez qu’il s’agit d’une erreur, contactez un administrateur."
    />
  );
}