import { Suspense } from "react";

import { redirect } from "next/navigation";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";

type DirectoryUserRedirectProps = {
  params: Promise<{ userId: string }>;
};

async function DirectoryUserRedirect({ params }: DirectoryUserRedirectProps) {
  const { userId } = await params;
  redirect(`/people/${userId}`);
  return null;
}

export default function DirectoryUserRedirectPage(props: DirectoryUserRedirectProps) {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <DirectoryUserRedirect params={props.params} />
    </Suspense>
  );
}
