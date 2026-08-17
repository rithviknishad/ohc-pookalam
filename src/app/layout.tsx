import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Onam Pookalam Vote",
  description: "Vote for the Onam pookalam design of the OHC Network.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className="bg-soft-background flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
