import type { Metadata, Viewport } from "next";
import { Fraunces, Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const bnFont = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-bn", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://onesmilebd.com"),
  title: { default: "One Smile Dental Lounge | Microscope Dentist in Uttara, Dhaka", template: "%s | One Smile Dental Lounge" },
  description:
    "Uttara's first microscope dentistry since 2015. Microscopic root canal, medical diastema correction and dental implants at One Smile Dental Lounge, Sector 11, Uttara.",
};

export const viewport: Viewport = { themeColor: "#FBFAF7", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${bnFont.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
