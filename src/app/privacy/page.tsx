"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePillSlider } from "@/lib/pill-slider";
import { 
  ShieldCheck, 
  Camera, 
  Bell, 
  Trash2, 
  Lock, 
  Mail, 
  FileText, 
  CheckCircle2, 
  ChevronRight,
  ExternalLink,
  Menu,
  ChevronDown,
  Sparkles,
  Smartphone,
  Server,
  Layers,
  MapPin,
  Phone,
  Cookie,
  Bot
} from "lucide-react";

const NAV_TABS = [
  { name: "Privacy", href: "/privacy", active: true },
  { name: "Terms", href: "/terms", active: false },
  { name: "Account Deletion", href: "/account-deletion", active: false },
];

const SECTIONS = [
  { id: "overview", label: "Overview & Mobile App" },
  { id: "information-collected", label: "1. Information We Collect" },
  { id: "how-we-use", label: "2. How We Use Information" },
  { id: "sharing-disclosure", label: "3. Information Sharing" },
  { id: "data-security", label: "4. Data Security" },
  { id: "cookies-ads", label: "5. Cookies & Ad Measurement" },
  { id: "third-party", label: "6. Third-Party Services" },
  { id: "ai-assistants", label: "7. AI Assistants" },
  { id: "mobile-permissions", label: "8. App Permissions" },
  { id: "retention-deletion", label: "9. Data Retention & Deletion" },
  { id: "your-rights", label: "10. Your Rights" },
  { id: "children-privacy", label: "11. Children’s Privacy" },
  { id: "contact", label: "12. Questions & Contact" },
];

export default function PrivacyPage() {
  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isClickingRef = useRef(false);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Animated sliding spring pill for Table of Contents
  const tocNavRef = useRef<HTMLElement>(null);
  const tocActivePillRef = useRef<HTMLDivElement>(null);
  const tocHoverPillRef = useRef<HTMLDivElement>(null);
  const tocHoveredRef = useRef<HTMLElement | null>(null);
  const placeToc = usePillSlider(tocNavRef);

  // Synchronize the active pill when active section changes
  useEffect(() => {
    const list = tocNavRef.current;
    if (!list) return;
    placeToc(tocActivePillRef.current, list.querySelector<HTMLElement>("[data-toc][data-active]"));
    placeToc(tocHoverPillRef.current, tocHoveredRef.current);
  }, [activeSection, placeToc]);

  // Reliable programmatic smooth scroll compatible with Lenis & native scrolling
  const scrollToSection = useCallback((id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    const el = document.getElementById(id);
    if (!el) return;

    // Immediately set active section to what the user clicked
    setActiveSection(id);
    setMobileMenuOpen(false);

    // Prevent scroll event listener from overriding while animating
    isClickingRef.current = true;
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    clickTimeoutRef.current = setTimeout(() => {
      isClickingRef.current = false;
    }, 1100);

    // Check if Lenis smooth scroll provider is running on window
    const lenis = typeof window !== "undefined" ? (window as any).__lenis : null;
    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(el, { offset: -90, duration: 0.9 });
    } else {
      const topOffset = el.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
    }

    if (typeof window !== "undefined" && window.history?.replaceState) {
      window.history.replaceState(null, "", `#${id}`);
    }
  }, []);

  // Update active section on scroll using getBoundingClientRect
  useEffect(() => {
    const handleScroll = () => {
      if (isClickingRef.current) return;

      // When near bottom of page, highlight the last section
      const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;
      if (isAtBottom) {
        setActiveSection(SECTIONS[SECTIONS.length - 1].id);
        return;
      }

      // Check section bounding rects relative to viewport top (90px header offset)
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) {
            setActiveSection(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle hash on initial mount
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      if (SECTIONS.some((s) => s.id === hash)) {
        setTimeout(() => {
          scrollToSection(hash);
        }, 150);
      }
    }
  }, [scrollToSection]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-40 overflow-x-clip selection:bg-emerald-500/20">
      
      {/* ── TOP HERO BANNER (Standard Theme Color, No Gradients) ── */}
      <div className="max-w-7xl mx-auto pt-4 sm:pt-8 px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl md:rounded-[2.5rem] border border-border bg-card shadow-xs py-8 sm:py-12 md:py-14 px-4 sm:px-8 md:px-12 text-center">
          <p className="text-[11px] sm:text-xs uppercase tracking-widest font-bold text-muted-foreground mb-2.5 sm:mb-3">
            Kaleidonex Technologies LLP • Legal
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground">
            Privacy <span className="text-emerald-600 dark:text-emerald-400">policy.</span>
          </h1>

          <p className="text-xs sm:text-base text-muted-foreground max-w-2xl mx-auto mt-3 sm:mt-4 font-normal leading-relaxed px-2">
            Kaleidonex Technologies LLP is committed to protecting the privacy of all users across the [Platform Name], including the [Platform Website] and the [Mobile App Name].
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

      {/* ── MOBILE QUICK NAV ACCORDION BAR (Mobile / Tablet) ── */}
      <div className="lg:hidden sticky top-16 z-30 max-w-6xl mx-auto px-4 mt-6">
        <div className="bg-card/95 backdrop-blur-md border border-border rounded-2xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-full flex items-center justify-between p-3.5 text-xs font-semibold text-foreground"
          >
            <span className="flex items-center gap-2">
              <Menu className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Section: {SECTIONS.find((s) => s.id === activeSection)?.label}</span>
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform ${mobileMenuOpen ? "rotate-180" : ""}`} />
          </button>

          {mobileMenuOpen && (
            <div className="p-2 border-t border-border/60 bg-muted/30 grid grid-cols-1 gap-1 max-h-60 overflow-y-auto">
              {SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={(e) => scrollToSection(sec.id, e)}
                  className={`text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    activeSection === sec.id
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold"
                      : "text-muted-foreground hover:bg-muted/60"
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── MAIN CONTENT: 2-COLUMN LAYOUT (FIXED STICKY SIDEBAR + CONTENT) ── */}
      <div className="max-w-7xl mx-auto mt-6 sm:mt-10 px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* LEFT COLUMN: Sticky Navigation Sidebar (Desktop) */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 self-start sticky top-20">
            <div className="space-y-4 max-w-[280px] w-full max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-none pr-1">
              <div className="bg-card border border-border/80 rounded-2xl p-3.5 sm:p-4 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5 px-2">
                  Table of Contents
                </p>
                <nav 
                  ref={tocNavRef}
                  className="relative space-y-0.5 text-sm"
                  onPointerOver={(event) => {
                    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-toc]");
                    tocHoveredRef.current = target;
                    placeToc(tocHoverPillRef.current, target && !target.dataset.active ? target : null);
                  }}
                  onPointerLeave={() => {
                    tocHoveredRef.current = null;
                    placeToc(tocHoverPillRef.current, null);
                  }}
                >
                  {/* Sliding Hover Pill */}
                  <div
                    ref={tocHoverPillRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 z-0 rounded-xl bg-muted/60 opacity-0 will-change-transform"
                  />

                  {/* Sliding Active Pill (Spring Animation Physics) */}
                  <div
                    ref={tocActivePillRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 z-0 rounded-xl bg-emerald-500/10 border border-emerald-500/25 dark:bg-emerald-500/15 shadow-2xs opacity-0 will-change-transform"
                  />

                  {SECTIONS.map((sec) => {
                    const isActive = activeSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        data-toc
                        data-active={isActive || undefined}
                        onClick={(e) => scrollToSection(sec.id, e)}
                        className={`relative z-10 w-full text-left group flex items-center justify-between px-2.5 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-300 ease-spring active:scale-[0.98] cursor-pointer ${
                          isActive
                            ? "text-emerald-700 dark:text-emerald-300 font-semibold"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span className="text-left leading-snug flex-1">{sec.label}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 ml-2 animate-pulse" />
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Direct Support Card with fixed scrolling */}
              <div className="bg-muted/40 border border-border/60 rounded-2xl p-3.5 sm:p-4 text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Privacy Inquiries</span>
                </div>
                <p className="text-muted-foreground leading-relaxed text-[11px] sm:text-xs">
                  Need to review or request deletion of your school records?
                </p>
                <button
                  type="button"
                  onClick={(e) => scrollToSection("retention-deletion", e)}
                  className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline pt-0.5 text-xs cursor-pointer"
                >
                  <span>Request Account Deletion</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN: Policy Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-10 sm:space-y-14 leading-relaxed">

            {/* Overview & About App */}
            <section id="overview" className="scroll-mt-28 space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
                <FileText className="w-5 sm:w-6 h-5 sm:h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Introduction & Services Covered</span>
              </h2>
              <p className="text-muted-foreground text-xs sm:text-sm md:text-base leading-relaxed">
                Kaleidonex Technologies LLP (&ldquo;Kaleidonex&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) is committed to protecting the privacy of all users of the [Platform Name] (an enterprise educational SaaS product operated by Kaleidonex Technologies LLP, LLPIN: ACJ-2543). This Privacy Policy covers the following services:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div className="p-4 rounded-2xl bg-card border border-border/80 shadow-xs space-y-2">
                  <span className="text-xs font-bold text-foreground flex items-center gap-2">
                    <Server className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    [Platform Website] ([your-domain.com])
                  </span>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    A multi-tenant SaaS platform enabling educational institutions to manage their administrative and academic operations.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-card border border-border/80 shadow-xs space-y-2">
                  <span className="text-xs font-bold text-foreground flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    [Mobile App Name]
                  </span>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    A dedicated mobile application for students, parents, and employees to access school services, view academic records, track attendance, manage fees, and communicate with the school.
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground italic pt-1">
                By using our platform, you consent to the data practices described in this Privacy Policy.
              </p>

              <div className="p-4 rounded-2xl bg-muted/40 border border-border/80 text-xs sm:text-sm space-y-1.5 mt-2">
                <strong className="text-foreground font-semibold block">About the Mobile Application</strong>
                <p className="text-muted-foreground leading-relaxed">
                  The [Mobile App Name] functions as a professional school management tool for students, parents, and employees. It requires authentication and serves authorized users for accessing academic records, attendance, fee details, transport tracking, homework, timetables, and school communications.
                </p>
              </div>
            </section>

            {/* 1. Information We Collect */}
            <section id="information-collected" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                1. Information We Collect
              </h2>
              <p className="text-muted-foreground text-xs sm:text-sm md:text-base">
                We collect personal, academic, and device data strictly needed to operate educational workflows:
              </p>

              <div className="space-y-4 pt-1">
                {/* Personal information */}
                <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border/80 shadow-xs space-y-2">
                  <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    Personal Information
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground ml-2">
                    <li>Account details (name, email, phone number, password)</li>
                    <li>Profile information, role, and organizational affiliation</li>
                    <li>Student information (admission details, academic records, guardian details)</li>
                    <li>Billing address and payment details (processed through Razorpay; raw card details are never stored on our servers)</li>
                    <li>Communications and support tickets</li>
                  </ul>
                </div>

                {/* Automatically collected */}
                <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border/80 shadow-xs space-y-2">
                  <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    Automatically Collected Information
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground ml-2">
                    <li>Device information (browser, operating system, device type)</li>
                    <li>Usage data and interaction patterns within the platform</li>
                    <li>IP addresses, access times, and referral URLs</li>
                    <li>Cookies and local storage for secure session management</li>
                  </ul>
                </div>

                {/* Academic & administrative */}
                <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border/80 shadow-xs space-y-2">
                  <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    Academic & Administrative Data
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground ml-2">
                    <li>Student records, attendance data, exam results, and report cards</li>
                    <li>Fee payment records and transaction history</li>
                    <li>Transport routes and tracking data (when enabled by school)</li>
                    <li>Documents, images, and media uploaded by authorized users</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 2. How We Use Information */}
            <section id="how-we-use" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                2. How We Use Your Information
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                We use the collected information exclusively to:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  "Provide and maintain school management services",
                  "Authenticate users and manage access controls",
                  "Process fee payments and send payment notifications",
                  "Manage student records, attendance, and academic performance",
                  "Enable communication between schools, parents, and students",
                  "Send administrative updates and security alerts",
                  "Respond to support inquiries and provide assistance",
                  "Analyze usage patterns to improve platform functionality",
                  "Detect and prevent fraud or unauthorized access",
                  "Comply with legal and statutory educational obligations"
                ].map((item, idx) => (
                  <div key={idx} className="p-3 bg-muted/40 rounded-xl text-xs text-muted-foreground flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Information Sharing & Disclosure */}
            <section id="sharing-disclosure" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                3. Information Sharing & Disclosure
              </h2>
              <div className="p-4 rounded-2xl bg-card border border-border/80 space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-foreground">
                  We do not sell, trade, or rent your personal information to third parties.
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Information may only be shared with:
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground ml-2">
                  <li><strong>Service Providers:</strong> Razorpay and AWS under strict non-disclosure and data processing agreements.</li>
                  <li><strong>School Administrators:</strong> Authorized staff within their institutional workflows.</li>
                  <li><strong>Legal Authorities:</strong> When formally required under applicable Indian or international law.</li>
                  <li><strong>Business Transfers:</strong> In the event of an institutional merger or acquisition.</li>
                  <li><strong>Security & Protection:</strong> When necessary to protect rights, safety, and system security.</li>
                </ul>
              </div>
            </section>

            {/* 4. Data Security */}
            <section id="data-security" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  4. Data Security
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                We implement robust security measures to protect your data:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                <div className="p-4 rounded-2xl bg-card border border-border/80 space-y-1.5">
                  <strong className="text-xs sm:text-sm font-semibold text-foreground block">256-bit SSL/TLS</strong>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    End-to-end encryption for all API, web, and mobile data transmission.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-card border border-border/80 space-y-1.5">
                  <strong className="text-xs sm:text-sm font-semibold text-foreground block">Multi-Tenant Isolation</strong>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Each school’s institutional data is completely separated and partitioned.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-card border border-border/80 space-y-1.5">
                  <strong className="text-xs sm:text-sm font-semibold text-foreground block">AWS Cloud (Mumbai)</strong>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Enterprise cloud infrastructure with role-based access control, MFA, and OAuth.
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground italic">
                * Note: No method of transmission over the Internet or electronic storage is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.
              </p>
            </section>

            {/* 5. Cookies & Ad Measurement */}
            <section id="cookies-ads" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                  <Cookie className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  5. Cookies & Ad Measurement
                </h2>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border/80 space-y-3">
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  We use cookies to maintain authentication sessions, remember user preferences, analyze usage patterns, and improve platform workflows. Users can manage cookie preferences through browser settings.
                </p>
                <div className="p-3 bg-muted/40 rounded-xl space-y-1.5 text-xs text-muted-foreground">
                  <strong className="text-foreground block font-semibold">Measuring Our Ads ([your-domain.com] Only)</strong>
                  <p className="leading-relaxed">
                    Our public website ([your-domain.com]) uses Google Ads tags to measure which of our ads lead to demo requests. When you book a demo, the phone number you enter is hashed (turned into a one-way code) in your browser before it is sent to Google, so Google can match the booking to an ad click. Google does not receive the number in readable form. <strong className="text-foreground">The school portal and mobile app do NOT use these tags.</strong>
                  </p>
                </div>
              </div>
            </section>

            {/* 6. Third-Party Services */}
            <section id="third-party" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  6. Third-Party Services
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Our platform integrates with the following third-party services:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-card border border-border/80 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">Razorpay</strong>
                  <span className="text-muted-foreground">PCI-DSS compliant payment processing for school fees.</span>
                </div>
                <div className="p-3 bg-card border border-border/80 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">Google Services</strong>
                  <span className="text-muted-foreground">Analytics, ad measurement (on [your-domain.com] only) & OAuth.</span>
                </div>
                <div className="p-3 bg-card border border-border/80 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">Microsoft & Apple</strong>
                  <span className="text-muted-foreground">Single Sign-On (OAuth) authentication.</span>
                </div>
                <div className="p-3 bg-card border border-border/80 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">AWS (Amazon Web Services)</strong>
                  <span className="text-muted-foreground">Secure cloud infrastructure and encrypted storage in Mumbai.</span>
                </div>
              </div>
            </section>

            {/* 7. AI Assistants */}
            <section id="ai-assistants" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  7. AI Assistants Connected by Your School
                </h2>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border/80 space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                <p>
                  A school administrator can connect an AI assistant such as ChatGPT or Claude to the school&apos;s [Platform Name] account. The assistant can only read or act on the modules that the administrator&apos;s connection credential allows, and every request it makes is recorded in the school&apos;s activity log under the staff member who connected it. The AI provider processes the questions you type and the answers it receives under its own privacy policy.
                </p>
                <p>
                  When an assistant finds that the platform has no feature for what a user asked, it may file a capability request with us after the user agrees. We store only a short description of the missing feature and an optional module name, attributed to the school&apos;s connection credential, and use it solely to improve the product. <strong className="text-foreground">We do not receive or store the conversation itself.</strong>
                </p>
              </div>
            </section>

            {/* 8. Mobile Permissions */}
            <section id="mobile-permissions" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  8. Mobile Application Permissions
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                The [Mobile App Name] may request the following device permissions:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-muted/40 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">Camera</strong>
                  <span className="text-muted-foreground">For capturing student profile photos, documents, and attendance QR codes.</span>
                </div>
                <div className="p-3 bg-muted/40 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">Storage / Photos</strong>
                  <span className="text-muted-foreground">For uploading academic documents, homework, and media files.</span>
                </div>
                <div className="p-3 bg-muted/40 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">Internet Access</strong>
                  <span className="text-muted-foreground">For secure server communication and live data synchronization.</span>
                </div>
                <div className="p-3 bg-muted/40 rounded-xl text-xs space-y-1">
                  <strong className="text-foreground block font-semibold">Push Notifications</strong>
                  <span className="text-muted-foreground">For attendance alerts, fee reminders, homework updates, and notices.</span>
                </div>
                <div className="p-3 bg-muted/40 rounded-xl text-xs space-y-1 sm:col-span-2">
                  <strong className="text-foreground block font-semibold">Location</strong>
                  <span className="text-muted-foreground">For school transport bus tracking functionality (only when enabled by the school).</span>
                </div>
              </div>
              <p className="text-xs font-semibold text-foreground pt-1">
                No data collected through these permissions is used for advertising or shared with third parties for marketing purposes.
              </p>
            </section>

            {/* 9. Data Retention & Account Deletion */}
            <section id="retention-deletion" className="scroll-mt-28 space-y-5 border-t border-border/60 pt-8 sm:pt-10">
              <div className="bg-red-500/5 dark:bg-red-950/25 border border-red-500/25 rounded-3xl p-5 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 sm:p-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 shrink-0">
                    <Trash2 className="w-5 sm:w-6 h-5 sm:h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400">
                      9. Data Retention & Account Deletion
                    </h2>
                    <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                      Compliant with Google Play Store Policies, GDPR & Indian Regulations
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-foreground font-medium leading-relaxed">
                  Personal data is retained while accounts are active and as needed for service provision and legal compliance. Upon account deletion, personal data will be removed within <strong>90 days</strong>, except where retention is required by law. Academic records may be retained longer as required by educational regulations.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="bg-card border border-border/80 rounded-2xl p-4 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 block">
                      In-App Mobile Deletion
                    </span>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Inside the [Mobile App Name], open <strong>Profile &rarr; Delete Account</strong>. Confirm the security prompt to initiate account deletion immediately.
                    </p>
                  </div>

                  <div className="bg-card border border-border/80 rounded-2xl p-4 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 block">
                      Web Request Portal
                    </span>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      You can also submit an erasure request directly through our online form:
                    </p>
                    <Link
                      href="/account-deletion"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline hover:opacity-80 pt-1"
                    >
                      <span>Open Account Deletion Request Form</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* 10. Your Rights */}
            <section id="your-rights" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                10. Your Rights
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                You may request to:
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-muted-foreground ml-2">
                <li>Access personal information we hold about you</li>
                <li>Correct inaccurate or incomplete data</li>
                <li>Delete your personal data (subject to legal requirements and institutional policies)</li>
                <li>Obtain your data in a portable, machine-readable format</li>
                <li>Unsubscribe from non-essential communications</li>
                <li>Withdraw consent for data processing</li>
              </ul>
              <p className="text-xs text-muted-foreground pt-1">
                To exercise any of these rights, contact our Data Protection Officer at{" "}
                <a href="mailto:contact@kaleidonex.org" className="text-primary underline font-medium">
                  contact@kaleidonex.org
                </a>{" "}
                or{" "}
                <a href="mailto:support@[your-domain.com]" className="text-primary underline font-medium">
                  support@[your-domain.com]
                </a>.
              </p>
            </section>

            {/* 11. Children's Privacy */}
            <section id="children-privacy" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <div className="bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/20 rounded-2xl p-5 sm:p-6 space-y-2.5">
                <h2 className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300">
                  11. Children’s Privacy
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Our platform handles student data, which may include information about minors. All student data is managed under the authorization and supervision of the respective educational institution and their parents / guardians. We do not knowingly collect personal information from children without institutional and parental / guardian authorization.
                </p>
              </div>
            </section>

            {/* 12. Contact & Company Details */}
            <section id="contact" className="scroll-mt-28 space-y-4 border-t border-border/60 pt-8 sm:pt-10">
              <div className="bg-card border border-border/80 rounded-2xl p-5 sm:p-7 space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
                  <Mail className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>12. Questions? We’re Here.</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-muted-foreground">
                  <div className="space-y-1">
                    <strong className="text-foreground block font-semibold">Entity Name & Registration</strong>
                    <p className="font-medium text-foreground">Kaleidonex Technologies LLP</p>
                    <p className="text-[11px] text-muted-foreground">LLPIN: ACJ-2543 (ROC Patna)</p>
                  </div>
                  <div className="space-y-1">
                    <strong className="text-foreground block font-semibold">Email Contacts</strong>
                    <p><a href="mailto:contact@kaleidonex.org" className="text-primary underline">contact@kaleidonex.org</a></p>
                    <p className="text-[11px]"><a href="mailto:support@[your-domain.com]" className="text-muted-foreground hover:underline">support@[your-domain.com]</a></p>
                  </div>
                  <div className="space-y-1">
                    <strong className="text-foreground block font-semibold">Phone / WhatsApp</strong>
                    <p><a href="tel:+919798243828" className="text-primary underline">+91 97982 43828</a></p>
                    <p className="text-[11px] text-muted-foreground">Support: +91 92035 10698</p>
                  </div>
                  <div className="space-y-1">
                    <strong className="text-foreground block font-semibold">Registered Office Address</strong>
                    <p className="leading-relaxed text-xs">
                      C/O Kaushlendra Kumar Ray, Vill-Kancha, Tola-Kancha Panchkancha, Block-Vidyapati Nagar, Dist-Samastipur, Bihar, India - 848503
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-border/60 text-xs text-muted-foreground">
                  <strong className="text-foreground block mb-1">Changes to This Policy</strong>
                  <p>
                    We may update this Privacy Policy from time to time. Changes will be posted on the platform with an updated &ldquo;Last updated&rdquo; date. Your continued use of the platform after changes are posted constitutes your acceptance of the revised policy.
                  </p>
                </div>
              </div>
            </section>

            {/* Generous bottom buffer so bottom sections can scroll fully into view */}
            <div className="h-32 sm:h-48" />

          </main>
        </div>
      </div>
    </div>
  );
}
