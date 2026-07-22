import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LifeOps Command Center",
    template: "%s | LifeOps Command Center",
  },
  description:
    "A synthetic, AI-assisted personal operations demo for clear priorities, ownership, capacity, risk, and execution visibility.",
  applicationName: "LifeOps Command Center",
  icons: { icon: "/app-icon?size=192", apple: "/app-icon?size=192" },
  robots: { index: true, follow: true },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "LifeOps" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1014",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><PwaRegister />{children}</body></html>;
}
