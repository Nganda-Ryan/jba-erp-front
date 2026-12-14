import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist_Mono } from "next/font/google";

import NavigationProgress from "@/components/common/NavigationProgress";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

import "./globals.css";
import { TanstackProviders } from "./providers";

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
      className={cn(geistMono.variable, "h-full antialiased")}
    >
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>
          <TanstackProviders>
            <NavigationProgress />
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
