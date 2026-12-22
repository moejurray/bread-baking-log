import type { Metadata } from "next";
import { openOnListScript } from "./open-on-list";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bread Baking Log",
  description: "A baker's experimental notebook.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: openOnListScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
