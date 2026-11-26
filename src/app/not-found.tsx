import Link from "next/link";

export const instant = false;

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1 className="text-xl font-semibold">Page introuvable</h1>
      <Link className="text-primary underline" href="/dashboard">
        Retour à Ma Routine
      </Link>
    </div>
  );
}
