"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  Loader2Icon,
  TriangleAlertIcon,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme}
      position="top-right"
      offset={{ top: "4.25rem" }}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-[var(--toast-icon)]" />,
        error: <CircleXIcon className="size-4 text-[var(--toast-icon)]" />,
        warning: (
          <TriangleAlertIcon className="size-4 text-[var(--toast-icon)]" />
        ),
        info: <InfoIcon className="size-4 text-[var(--toast-icon)]" />,
        loading: (
          <Loader2Icon className="size-4 animate-spin text-[var(--toast-icon)]" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
