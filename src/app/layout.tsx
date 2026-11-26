import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist_Mono, Inter } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

import "./globals.css";
import { TanstackProviders } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JBA Digital - Portail interne",
  description: "ERP interne JBA Digital : routine, équipe, projets, finance.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="fr"
      className={cn(
        inter.variable,
        geistMono.variable,
        "h-full antialiased",
      )}
    >
      <body className={cn(inter.className, "min-h-full flex flex-col font-sans")}>
        <ThemeProvider>
          <TanstackProviders>
            <TooltipProvider delayDuration={300}>
              {children}
            </TooltipProvider>
            <Toaster />
          </TanstackProviders>
        </ThemeProvider>
      </body>
    </html>
  );
}
