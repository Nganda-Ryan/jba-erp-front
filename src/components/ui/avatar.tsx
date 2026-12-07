"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { Eye } from "lucide-react";
import { Blobatar } from "@blobatar/react";
import "blobatar/motion.css";

import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

type AvatarSize = "sm" | "md" | "lg" | "xl";

const SIZE_CLASS: Record<AvatarSize, string> = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-[68px] text-lg",
};

const IMAGE_SIZES: Record<AvatarSize, string> = {
  sm: "32px",
  md: "40px",
  lg: "48px",
  xl: "68px",
};

const EYE_CLASS: Record<AvatarSize, string> = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4",
  xl: "size-5",
};

const SIZE_PX: Record<AvatarSize, number> = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 68,
};

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

export type AvatarProps = {
  name: string;
  src?: string | null;
  alt?: string;
  size?: AvatarSize;
  className?: string;
  statusClassName?: string;
};

export function Avatar({
  name,
  src = null,
  alt,
  size = "md",
  className,
  statusClassName,
}: AvatarProps) {
  const imageUrl = src && isHttpUrl(src) ? src : null;
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(imageUrl) && !failed;

  const openPreview = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!imageUrl) return;
    window.open(imageUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={cn("relative shrink-0", SIZE_CLASS[size], className)}>
      {showImage ? (
        <button
          type="button"
          onClick={openPreview}
          aria-label={t("people.profile.photoPreview", undefined, { name })}
          className="group relative flex size-full cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border"
        >
          <Image
            src={imageUrl}
            alt={alt ?? name}
            fill
            sizes={IMAGE_SIZES[size]}
            unoptimized
            className="object-cover"
            onError={() => setFailed(true)}
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/50">
            <Eye
              className={cn(
                "text-white opacity-0 transition-opacity group-hover:opacity-100",
                EYE_CLASS[size],
              )}
              aria-hidden
            />
          </span>
        </button>
      ) : (
        <Blobatar
          name={name || "?"}
          animate="hover"
          background="circle"
          size={SIZE_PX[size]}
          title={name}
          className="size-full"
        />
      )}
      {statusClassName ? (
        <span
          className={cn(
            "pointer-events-none absolute right-0 bottom-0 z-10 rounded-full border border-background shadow-sm ring-1 ring-border",
            statusClassName,
          )}
          aria-hidden
        />
      ) : null}
    </div>
  );
}
