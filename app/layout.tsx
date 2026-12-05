import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#060b18" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://csdenterprises.in"),
  title: {
    default: "CSD Enterprises | Industrial Automation, IT Infrastructure & System Integration",
    template: "%s | CSD Enterprises",
  },
  description:
    "Delivering mission-critical PLC/SCADA, CCTV Surveillance, Hydrometrology AWS, IT Networks, and Offshore Satcom solutions across India since 2019.",
  keywords: [
    "Industrial Automation",
    "PLC SCADA System Integrator",
    "Explosion Proof CCTV Surveillance",
    "Hydrometrology Automatic Weather Stations",
    "IT Network Infrastructure",
    "Offshore Satcom Mumbai High",
    "CSD Enterprises Mumbai",
    "B2B System Integration India",
  ],
  authors: [{ name: "CSD Enterprises" }],
  creator: "CSD Enterprises",
  publisher: "CSD Enterprises",
  applicationName: "CSD Enterprises",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CSD Enterprises",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/logo/csd-logo.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://csdenterprises.in",
    siteName: "CSD Enterprises",
    title: "CSD Enterprises | Industrial Automation & System Integration",
    description:
      "Enterprise systems integration, PLC/DCS, SCADA, explosion-proof CCTV, AWS hydrometrology, and mission-critical IT infrastructure for offshore & onshore clients.",
    images: [
      {
        url: "/images/automation-hero.jpg",
        width: 1200,
        height: 630,
        alt: "CSD Enterprises Industrial Automation & Telemetry",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CSD Enterprises | Industrial Automation & IT Infrastructure",
    description:
      "Offshore & onshore systems integration, PLC/SCADA, CCTV surveillance, and hydrometrology solutions since 2019.",
    images: ["/images/automation-hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const stored = localStorage.getItem('csd_theme');
                if (stored === 'light') {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('light');
                } else {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-red-600 selection:text-white">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
