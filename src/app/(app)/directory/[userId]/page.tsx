import { redirect } from "next/navigation";

export default async function DirectoryUserRedirectPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  redirect(`/people/${userId}`);
}