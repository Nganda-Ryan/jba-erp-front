"use client";

import { cn } from "@/lib/utils";

type RichTextContentProps = {
  html: string | null | undefined;
  className?: string;
  emptyMessage?: string;
};

function isEmptyHtml(html: string | null | undefined): boolean {
  if (!html) return true;
  const text = html.replace(/<[^>]*>/g, "").trim();
  return text.length === 0;
}

/** Read-only rendering for sanitized task description HTML. */
export function RichTextContent({ html, className, emptyMessage }: RichTextContentProps) {
  if (isEmptyHtml(html)) {
    return emptyMessage ? (
      <p className="text-sm text-muted-foreground">{emptyMessage}</p>
    ) : null;
  }

  return (
    <div
      className={cn(
        "rich-text-content text-sm leading-relaxed text-foreground",
        "[&_h2]:mb-2 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-semibold",
        "[&_h3]:mb-1 [&_h3]:mt-2 [&_h3]:text-sm [&_h3]:font-semibold",
        "[&_p]:mb-2 [&_p:last-child]:mb-0",
        "[&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5",
        "[&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5",
        "[&_a]:text-primary [&_a]:underline",
        "[&_strong]:font-semibold",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html ?? "" }}
    />
  );
}