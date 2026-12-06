"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  CheckCircle2, 
  ShieldAlert, 
  Trash2, 
  User, 
  Mail, 
  Building2, 
  UserCheck, 
  Smartphone,
  Scale,
  FileText,
  Lock,
} from "lucide-react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

const NAV_TABS = [
  { name: "Privacy", href: "/privacy", active: false },
  { name: "Terms", href: "/terms", active: false },
  { name: "Account Deletion", href: "/account-deletion", active: true },
];

export default function AccountDeletionPage() {
  const [submitted, setSubmitted] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    schoolName: "",
    role: "parent",
    reason: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-40 overflow-x-clip selection:bg-red-500/20">
      
      {/* ── TOP HERO BANNER (Standard Theme Color, No Gradients) ── */}
      <div className="max-w-7xl mx-auto pt-4 sm:pt-8 px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl md:rounded-[2.5rem] border border-border bg-card shadow-xs py-8 sm:py-12 md:py-14 px-4 sm:px-8 md:px-12 text-center">
          <p className="text-[11px] sm:text-xs uppercase tracking-widest font-bold text-muted-foreground mb-2.5 sm:mb-3">
            Kaleidonex Technologies LLP • Legal
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground">
            Account <span className="text-red-600 dark:text-red-400">deletion.</span>
          </h1>

          <p className="text-xs sm:text-base text-muted-foreground max-w-xl mx-auto mt-3 sm:mt-4 font-normal leading-relaxed px-2">
            Submit an online request to permanently erase your school user profile and account data.
          </p>

          <div className="mt-3.5 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-muted/60 border border-border text-foreground font-semibold text-xs sm:text-sm shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-foreground/60 shrink-0" />
              <span>Compliant with Google Play & GDPR • Updated 18 November 2026</span>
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

      {/* ── FORM & POLICY BODY ── */}
      <div className="max-w-4xl mx-auto mt-8 sm:mt-12 px-4 sm:px-6">
        {submitted ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-sm animate-in fade-in duration-300">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Deletion Request Received
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Your request for account deletion has been logged. Our data protection compliance officer will verify your credentials and execute permanent erasure within <strong>30 calendar days</strong>. A confirmation has been queued for <strong className="text-foreground">{formData.email}</strong>.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/privacy"
                className="w-full sm:w-auto px-6 py-3 rounded-2xl border border-border bg-card text-foreground font-semibold text-xs sm:text-sm hover:bg-muted/50 transition-colors shadow-xs"
              >
                Back to Privacy Policy
              </Link>
              <Link
                href="/"
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity shadow-xs"
              >
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-10">
            
            {/* 1. Sleek Modern Advisory Alert Card */}
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-muted/70 border border-border flex items-center justify-center text-foreground shrink-0 shadow-2xs">
                    <ShieldAlert className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                      Notice Before Submitting
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Important details regarding account erasure, retention rules, and instant in-app options.
                    </p>
                  </div>
                </div>

                <div className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
                  <Lock className="w-3 h-3 text-red-500" />
                  <span>Irreversible Action</span>
                </div>
              </div>

              {/* 3 Modern Feature Tiles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                
                {/* Tile 1: In-App Immediate Option */}
                <div className="group relative rounded-2xl border border-border bg-muted/30 p-4 sm:p-5 hover:bg-muted/50 transition-all shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-muted text-foreground flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      Instant
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-foreground">
                    In-App Immediate Option
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                    Inside the mobile app, tap <strong className="text-foreground">Profile &rarr; Delete Account</strong> for instant automated queueing without waiting for manual verification.
                  </p>
                </div>

                {/* Tile 2: Data Purged */}
                <div className="group relative rounded-2xl border border-border bg-muted/30 p-4 sm:p-5 hover:bg-muted/50 transition-all shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-muted text-foreground flex items-center justify-center">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      Permanent
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-foreground">
                    Data Purged Within 30 Days
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                    Login credentials, personal contact info, notification push tokens, and mobile identifiers are completely destroyed.
                  </p>
                </div>

                {/* Tile 3: Statutory Archival */}
                <div className="group relative rounded-2xl border border-border bg-muted/30 p-4 sm:p-5 hover:bg-muted/50 transition-all shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-muted text-foreground flex items-center justify-center">
                      <Scale className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      Statutory
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-foreground">
                    Statutory Archival
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                    Statutorily mandated academic audit transcripts or fee invoices are retained strictly for the duration required by applicable educational law.
                  </p>
                </div>

              </div>
            </div>

            {/* 2. Sleek Modern Form Card */}
            <form onSubmit={handleSubmit} className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 sm:p-10 shadow-xs space-y-7">

              <div className="relative z-10 border-b border-border/60 pb-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted/60 text-muted-foreground text-[11px] font-semibold tracking-wide uppercase mb-2">
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span>Online Request Form</span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black tracking-tight text-foreground">
                  Request Account & Data Erasure
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Enter your registered profile details below. Our compliance team verifies your authority and initiates permanent deletion across all systems.
                </p>
              </div>

              <div className="relative z-10 space-y-6">
                
                {/* Row 1: Full Name and Registered Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between" htmlFor="name">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-primary" />
                        Full Name
                      </span>
                      <span className="text-red-500 font-semibold text-[11px]">Required</span>
                    </label>
                    <Input
                      id="name"
                      type="text"
                      required
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="h-12 rounded-2xl border-input bg-background/60 dark:bg-zinc-800/50 hover:bg-background/80 dark:hover:bg-zinc-800/80 focus:bg-background dark:focus:bg-zinc-900 text-foreground text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-red-500/25 focus-visible:border-red-500 placeholder:text-muted-foreground/50 shadow-2xs"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between" htmlFor="email">
                      <span className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-primary" />
                        Registered Email Address
                      </span>
                      <span className="text-red-500 font-semibold text-[11px]">Required</span>
                    </label>
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="e.g. parent@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-12 rounded-2xl border-input bg-background/60 dark:bg-zinc-800/50 hover:bg-background/80 dark:hover:bg-zinc-800/80 focus:bg-background dark:focus:bg-zinc-900 text-foreground text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-red-500/25 focus-visible:border-red-500 placeholder:text-muted-foreground/50 shadow-2xs"
                    />
                  </div>

                </div>

                {/* Row 2: School Name and Account Role */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between" htmlFor="schoolName">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-primary" />
                        School / Institution Name
                      </span>
                      <span className="text-red-500 font-semibold text-[11px]">Required</span>
                    </label>
                    <Input
                      id="schoolName"
                      type="text"
                      required
                      placeholder="e.g. St. Jude Academy"
                      value={formData.schoolName}
                      onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                      className="h-12 rounded-2xl border-input bg-background/60 dark:bg-zinc-800/50 hover:bg-background/80 dark:hover:bg-zinc-800/80 focus:bg-background dark:focus:bg-zinc-900 text-foreground text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-red-500/25 focus-visible:border-red-500 placeholder:text-muted-foreground/50 shadow-2xs"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between" htmlFor="role">
                      <span className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-primary" />
                        Account Role
                      </span>
                      <span className="text-red-500 font-semibold text-[11px]">Required</span>
                    </label>
                    <Select
                      value={formData.role}
                      onValueChange={(val) => setFormData({ ...formData, role: val })}
                    >
                      <SelectTrigger 
                        id="role"
                        className="w-full h-12 rounded-2xl border-input bg-background/60 dark:bg-zinc-800/50 hover:bg-background/80 dark:hover:bg-zinc-800/80 focus:bg-background dark:focus:bg-zinc-900 text-foreground text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-red-500/25 focus-visible:border-red-500 shadow-2xs"
                      >
                        <SelectValue placeholder="Select Account Role" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-border/80 bg-popover/95 dark:bg-zinc-900/95 backdrop-blur-xl shadow-2xl">
                        <SelectItem value="parent">Parent / Guardian</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="teacher">Teacher / Faculty</SelectItem>
                        <SelectItem value="staff">Staff Member</SelectItem>
                        <SelectItem value="admin">School Administrator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                </div>

                {/* Row 3: Reason for Deletion */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between" htmlFor="reason">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-primary" />
                      Reason for Deletion
                    </span>
                    <span className="text-muted-foreground font-normal text-[11px]">(Optional)</span>
                  </label>
                  <Textarea
                    id="reason"
                    rows={3}
                    placeholder="Optional details to help us process your request faster (e.g. graduated, school transfer, or privacy preference)..."
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    className="min-h-24 rounded-2xl border-input bg-background/60 dark:bg-zinc-800/50 hover:bg-background/80 dark:hover:bg-zinc-800/80 focus:bg-background dark:focus:bg-zinc-900 text-foreground text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-red-500/25 focus-visible:border-red-500 placeholder:text-muted-foreground/50 resize-none shadow-2xs"
                  />
                </div>

                {/* Irreversible Confirmation Checkbox Card */}
                <div 
                  onClick={() => setConfirmed(!confirmed)}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer select-none flex items-start gap-3.5 ${
                    confirmed
                      ? "bg-red-500/10 border-red-500/40 shadow-xs"
                      : "bg-muted/30 dark:bg-zinc-800/30 border-border/70 hover:bg-muted/50 hover:border-border"
                  }`}
                >
                  <Checkbox
                    id="confirm-deletion"
                    checked={confirmed}
                    onCheckedChange={(checked) => setConfirmed(checked === true)}
                    className="mt-0.5 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600 focus-visible:ring-red-500/30"
                  />
                  <label htmlFor="confirm-deletion" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                    <strong className="text-foreground font-semibold">I confirm that I wish to permanently delete my account and data.</strong> I understand that this action is irreversible and will permanently delete login credentials, personal profile information, communication histories, and associated push notifications within 30 days.
                  </label>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3.5">
                  <Button
                    type="submit"
                    disabled={!confirmed}
                    variant="destructive"
                    className={`w-full sm:w-auto px-8 h-12 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-300 ease-spring active:scale-[0.97] flex items-center justify-center gap-2.5 shadow-sm ${
                      confirmed
                        ? "bg-red-600 hover:bg-red-700 text-white cursor-pointer hover:shadow-lg hover:shadow-red-600/25"
                        : "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Submit Permanent Deletion Request</span>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    className="w-full sm:w-auto px-6 h-12 rounded-2xl border-border/80 text-muted-foreground hover:text-foreground font-semibold text-xs sm:text-sm transition-all"
                  >
                    <Link href="/privacy">
                      Cancel & Return to Policy
                    </Link>
                  </Button>
                </div>

              </div>
            </form>

            {/* Direct Support & Verification Desk Footer */}
            <div className="p-5 sm:p-6 rounded-2xl bg-card/60 dark:bg-zinc-900/60 border border-border/80 text-center space-y-1.5 shadow-2xs backdrop-blur-md">
              <p className="text-xs font-bold text-foreground">
                Kaleidonex Technologies LLP • Legal Compliance & Data Protection Desk
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Direct Inquiries:{" "}
                <a href="mailto:contact@kaleidonex.org" className="text-primary hover:underline font-semibold">
                  contact@kaleidonex.org
                </a>{" "}
                • Phone / WhatsApp:{" "}
                <a href="tel:+919798243828" className="text-primary hover:underline font-semibold">
                  +91 97982 43828
                </a>
              </p>
              <p className="text-[11px] text-muted-foreground/75">
                Registered LLPIN: ACJ-2543 • Samastipur, Bihar, India - 848503
              </p>
            </div>

          </div>
        )}

        <div className="h-20 sm:h-32" />
      </div>
    </div>
  );
}
