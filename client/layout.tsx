import type { Metadata } from "next";
import "./globals.css";
import { SiteChrome } from "@/components/site-chrome";
import { AssistantWidget } from "@/components/assistant-widget";
export const metadata: Metadata = {
  title: "CaterPro — The Art of Extraordinary Gatherings",
  description: "Exceptional catering for extraordinary occasions.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteChrome>{children}</SiteChrome>
        <AssistantWidget />
      </body>
    </html>
  );
}
