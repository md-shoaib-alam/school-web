import type { Viewport } from "next";
import { Geist, Geist_Mono, Manrope, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { ThemeProvider } from "@/components/theme-provider";
import { MonitoringProvider } from "@/components/monitoring-provider";
import { GlobalErrorBoundary } from "@/components/error-boundary";
import JsonLd from "@/components/json-ld";
import { roleLabels } from "@/components/layout/nav-config";
import { SWITCH_KEY, SWITCH_TTL_MS } from "@/store/app-store/accounts";
import { OfflineGuard } from "@/components/offline-guard";

export const viewport: Viewport = {
  colorScheme: "light dark",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

import { generateAdvancedMetadata } from "@/lib/seo/metadata";

export const metadata = generateAdvancedMetadata();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            var pendingSwitch = JSON.parse(sessionStorage.getItem("${SWITCH_KEY}"));
            if (location.pathname.endsWith("/dashboard") && pendingSwitch && Date.now() - pendingSwitch.startedAt <= ${SWITCH_TTL_MS}) {
              var root = document.documentElement;
              var nameParts = pendingSwitch.name.split(" ").filter(Boolean);
              var labels = ${JSON.stringify(roleLabels)};
              var fields = {
                initials: nameParts.slice(0, 2).map(function(part) { return part[0]; }).join("").toUpperCase() || "AC",
                name: pendingSwitch.name,
                role: labels[pendingSwitch.role] || "",
                school: pendingSwitch.tenantName ? " / " + pendingSwitch.tenantName : ""
              };
              Object.keys(fields).forEach(function(key) {
                root.style.setProperty("--switch-" + key, '"' + CSS.escape(fields[key]) + '"');
              });
              root.dataset.switching = "true";
            }
          } catch {}
        ` }} />
        <JsonLd />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${manrope.variable} ${inter.variable} font-sans antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          storageKey="schoolsaas-theme"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>
            <MonitoringProvider>
              <GlobalErrorBoundary>
                <OfflineGuard>
                  {children}
                </OfflineGuard>
              </GlobalErrorBoundary>
            </MonitoringProvider>
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
