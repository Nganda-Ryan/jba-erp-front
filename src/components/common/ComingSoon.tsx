import ContentLayout from "@/components/cards/ContentLayout";

export function ComingSoon({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <ContentLayout title={title} description={description}>
      <p className="text-sm text-muted-foreground">
        Route préparée. L’API `core-api` n’expose pas encore ce domaine. Pas
        d’appel réseau tant que le contrat n’existe pas.
      </p>
    </ContentLayout>
  );
}
