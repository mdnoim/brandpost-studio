import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter-tight";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/archivo";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/bitter";
import "@fontsource-variable/libre-franklin";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Brandpost Studio", template: "%s | Brandpost Studio" },
  description: "Set up your personal brand once and plan 30 days of LinkedIn posts in your own voice. A concept project.",
};
export const viewport: Viewport = { themeColor: "#0094FF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
