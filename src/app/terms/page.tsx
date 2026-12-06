"use client";

import React, { useEffect, useCallback } from "react";
import Link from "next/link";
import { ShieldAlert, RefreshCw, CreditCard, Scale, HelpCircle } from "lucide-react";

const NAV_TABS = [
  { name: "Privacy", href: "/privacy", active: false },
  { name: "Terms", href: "/terms", active: true },
  { name: "Account Deletion", href: "/account-deletion", active: false },
];

export default function TermsPage() {
  const scrollToRefunds = useCallback((e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    const el = document.getElementById("refunds");
    if (!el) return;
    const lenis = typeof window !== "undefined" ? (window as any).__lenis : null;
    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(el, { offset: -90, duration: 0.9 });
    } else {
      const topOffset = el.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#refunds") {
      setTimeout(() => scrollToRefunds(), 150);
    }
  }, [scrollToRefunds]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-40 overflow-x-clip selection:bg-emerald-500/20">
      {/* ── TOP HERO BANNER (Standard Theme Color, No Gradients) ── */}
      <div className="max-w-7xl mx-auto pt-4 sm:pt-8 px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl md:rounded-[2.5rem] border border-border bg-card shadow-xs py-8 sm:py-12 md:py-14 px-4 sm:px-8 md:px-12 text-center">
          <p className="text-[11px] sm:text-xs uppercase tracking-widest font-bold text-muted-foreground mb-2.5 sm:mb-3">
            Kaleidonex Technologies LLP • Legal
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground">
            Terms of <span className="text-emerald-600 dark:text-emerald-400">service.</span>
          </h1>

          <p className="text-xs sm:text-base text-muted-foreground max-w-xl mx-auto mt-3 sm:mt-4 font-normal leading-relaxed px-2">
            Rules, expectations, and subscription terms for using our school platform.
          </p>

          <div className="mt-3.5 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-muted/60 border border-border text-foreground font-semibold text-xs sm:text-sm shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-foreground/60 shrink-0" />
              <span>Last updated: 18 November 2026</span>
            </div>
          </div>

          {/* Floating Pill Switcher */}
          <div className="mt-6 sm:mt-8 max-w-full overflow-x-auto scrollbar-none py-1">
            <div className="inline-flex items-center p-1 sm:p-1.5 bg-muted/40 border border-border shadow-2xs rounded-full gap-1 whitespace-nowrap">
              {NAV_TABS.map((tab) => (
                <Link
                  key={tab.name}
                  href={tab.href}
                  className={`px-3.5 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                    tab.active
                      ? "bg-foreground text-background shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  {tab.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── TERMS BODY CONTENT ── */}
      <div className="max-w-4xl mx-auto mt-10 sm:mt-16 px-4 sm:px-6 space-y-8 sm:space-y-12 text-xs sm:text-sm md:text-base leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>1. Agreement to Terms</span>
          </h2>
          <p className="text-muted-foreground">
            By accessing or subscribing to our school management platform, parent portals, or mobile applications, you agree to comply with and be bound by these Terms of Service, along with Google Play Store and Apple App Store standard terms.
          </p>
        </section>

        <section className="space-y-3 border-t border-border/60 pt-8">
          <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>2. Cancellation Policy & Easy Management</span>
          </h2>
          <p className="text-muted-foreground">
            You may cancel your parent premium subscription at any time without fees or penalties:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-muted-foreground ml-2">
            <li><strong>Google Play Android:</strong> Open Google Play Store &rarr; Tap your profile avatar &rarr; Subscriptions &rarr; Select our app &rarr; Cancel subscription.</li>
            <li><strong>Apple iOS:</strong> Open iPhone Settings &rarr; Tap Apple ID &rarr; Subscriptions &rarr; Cancel subscription.</li>
            <li><strong>Web Orders:</strong> Trigger cancellation directly in the Subscription Settings tab of the parent web portal.</li>
          </ul>
          <p className="text-xs text-muted-foreground mt-2">
            Following cancellation, all premium access privileges remain active until the conclusion of your current prepaid billing cycle.
          </p>
        </section>

        {/* REFUNDS SECTION */}
        <section id="refunds" className="scroll-mt-28 space-y-3 border-t border-border/60 pt-8">
          <div className="p-5 sm:p-7 rounded-3xl bg-card border border-border/80 shadow-xs space-y-3">
            <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>3. Refund & Cancellation Policy</span>
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Unless required by statutory consumer law, digital mobile app subscription payments are non-refundable once initiated. If you believe a billing discrepancy occurred:
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground ml-1">
              <li>For in-app purchases on Google Play or iOS, refund requests must be submitted directly through Google Play support or Apple Support.</li>
              <li>For direct web institutional settlements, contact school administrative billing within 7 days of invoice issuance.</li>
            </ul>
          </div>
        </section>

        <section className="space-y-3 border-t border-border/60 pt-8">
          <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>4. Limitation of Liability</span>
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Our platform is delivered on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis for academic workflow enhancement. While we strive for 99.9% uptime and immediate push alert transport, we cannot guarantee uninterrupted network performance under conditions outside our operational control.
          </p>
        </section>

        <section className="space-y-3 border-t border-border/60 pt-8">
          <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>5. Inquiries & Support</span>
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm">
            For terms interpretation, licensing, or institution-level contracts, please reach out to Kaleidonex Technologies LLP via{" "}
            <a href="mailto:contact@kaleidonex.org" className="text-primary underline font-medium">
              contact@kaleidonex.org
            </a>{" "}
            or call/WhatsApp +91 97982 43828.
          </p>
        </section>

        <div className="h-24 sm:h-36" />
      </div>
    </div>
  );
}
