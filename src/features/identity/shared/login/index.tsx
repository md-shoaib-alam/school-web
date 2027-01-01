"use client";

import { useQueryClient } from "@tanstack/react-query";
import { prepareDashboard } from "@/lib/dashboard-entry";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import styles from "./login.module.css";
import { copy } from "./copy";
import { LoginButtonSkeleton } from "./login-skeleton";
import { useAppStore, type UserRole } from "@/store/use-app-store";
import { dashboardHref, MAX_ACCOUNTS } from "@/store/app-store/accounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Eye,
  EyeOff,
  Mail,
  Loader2,
  Phone,
  ArrowRight,
  Headphones,
  Globe,
} from "lucide-react";
import { toast } from "sonner";
import { loginWithElysia } from "@/lib/api";
import { usePillSlider } from "@/lib/pill-slider";

export function LoginScreen({ redirectAfterLogin = false }: { redirectAfterLogin?: boolean }) {
  const queries = useQueryClient();
  const router = useRouter();
  const { login } = useAppStore();

  const [loginMode, setLoginMode] = useState<"email" | "id">("email");
  const [email, setEmail] = useState(() => {
    try { return localStorage.getItem("remembered_login_identifier") ?? ""; }
    catch { return ""; }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<keyof typeof copy>("English");
  const t = copy[selectedLanguage];
  const isEmail = loginMode === "email";
  const direction = "ltr";

  const methodsRef = useRef<HTMLDivElement>(null);
  const methodActivePillRef = useRef<HTMLDivElement>(null);
  const placeMethodPill = usePillSlider(methodsRef);

  useLayoutEffect(() => {
    const box = methodsRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-nav][aria-pressed='true']");
    placeMethodPill(methodActivePillRef.current, activeEl);
  }, [loginMode, selectedLanguage]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = methodsRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      placeMethodPill(
        methodActivePillRef.current,
        box.querySelector<HTMLElement>("[data-nav][aria-pressed='true']"),
        true
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const identifier = email.trim();

    if (!identifier || !password.trim()) {
      toast.error(
        loginMode === "email"
          ? "Please enter your Email address and password"
          : "Please enter your School ID/Phone and password"
      );
      return;
    }

    const isEmailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
    if (loginMode === "id" && isEmailFormat) { toast.error("Invalid School ID or Phone format"); return; }
    if (loginMode === "email" && !isEmailFormat) { toast.error("Please enter a valid email address."); return; }

    setLoading(true);

    if (typeof window !== "undefined") {
      if (rememberMe) localStorage.setItem("remembered_login_identifier", identifier);
      else localStorage.removeItem("remembered_login_identifier");
    }

    const loginPromise = loginWithElysia(identifier, password.trim()).then((data) => {
      const userData = data.user;
      const signedIn = login(
        {
          id: userData.id, name: userData.name, email: userData.email,
          role: userData.role as UserRole, avatar: userData.avatar,
          tenantId: userData.tenantId, tenantSlug: userData.tenantSlug,
          tenantName: userData.tenantName, tenantLogo: userData.tenantLogo || null,
          phone: userData.phone, address: userData.address,
          customRole: userData.customRole || null,
          platformRole: userData.platformRole || null,
          teacherProfile: userData.teacherProfile || null,
          staffProfile: userData.staffProfile || null,
          studentProfile: userData.studentProfile || null,
          currentSession: userData.currentSession || null,
        },
        { token: data.token, refreshToken: data.refreshToken },
      );
      if (!signedIn) {
        throw new Error(`You already have ${MAX_ACCOUNTS} accounts signed in on this browser. Sign out of one first.`);
      }
      // A client transition keeps the previous session's in-memory cache alive.
      queries.clear();
      const user = useAppStore.getState().currentUser!;
      prepareDashboard(queries, user, data.dashboardEntry);
      // The homepage handles both fresh and restored sessions itself.
      if (redirectAfterLogin) router.replace(dashboardHref(user));
      return data;
    });

    toast.promise(loginPromise, {
      loading: t.loading,
      success: (data) => `Welcome back, ${data.user.name}!`,
      error: (err: unknown) => err instanceof Error ? err.message : "Authentication failed",
    });

    try { await loginPromise; } catch { /* handled by toast */ } finally { setLoading(false); }
  };

  return (
    <main className={styles.page} lang={{ English: "en", Hindi: "hi" }[selectedLanguage]}>
      <div className={styles.login}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <svg aria-hidden viewBox="0 0 40 40" width="38" height="38">
              <path fill="#fff" d="M1 11 20 2l19 9-19 9z"/>
              <path fill="#87b5ff" d="M2 17 18 25v13L2 30z"/>
              <path fill="#467ef7" d="M38 17 22 25v13l16-8z"/>
            </svg>
            SchoolSaaS
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className={styles.language} aria-label={t.language}>
                <Globe size={15} />
                <span>{t.locale}</span>
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              sideOffset={8}
              className="w-36 rounded-2xl border border-slate-200/80 bg-white p-1.5 text-slate-900 shadow-xl"
            >
              {(Object.keys(copy) as (keyof typeof copy)[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setSelectedLanguage(lang)}
                  className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                    selectedLanguage === lang
                      ? "bg-slate-100 text-slate-900 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {copy[lang].locale}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </header>
        <section className={styles.access} dir={direction}>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
          <form onFocus={() => { void import("@/components/layout/app-layout").catch(() => {}); }} onSubmit={handleLogin} className={styles.form}>
            <div ref={methodsRef} className={styles.methods}>
              <div ref={methodActivePillRef} aria-hidden="true" className={styles.methodsPill} />
              {(["email", "id"] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  data-nav=""
                  aria-pressed={loginMode === mode}
                  disabled={loading}
                  onClick={() => {
                    if (mode === loginMode) return;
                    setLoginMode(mode);
                    setEmail("");
                  }}
                >
                  {mode === "email" ? <><Mail size={17} />{t.mailTab}</> : <><Phone size={17} />{t.id}</>}
                </button>
              ))}
            </div>
            <div>
              <Label htmlFor="login-identifier">{isEmail ? t.email : t.id}</Label>
              <Input id="login-identifier" type={isEmail ? "email" : "text"}
                placeholder={isEmail ? t.emailHint : t.idHint} value={email}
                onChange={e => setEmail(e.target.value)} autoComplete="username" required />
            </div>
            <div>
              <div className={styles.password}>
                <Label htmlFor="login-password">{t.password}</Label>
                <button type="button" onClick={() => router.push("/reset-password")}>{t.forgot}</button>
              </div>
              <div className="relative">
                <Input id="login-password" type={showPassword ? "text" : "password"}
                  placeholder={t.passwordHint} value={password} className="pe-12"
                  onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
                <button type="button" className={styles.reveal}
                  onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t.hide : t.show}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
            <Label className="min-h-6 w-fit cursor-pointer">
              <Checkbox id="remember-me" checked={rememberMe} onCheckedChange={v => setRememberMe(!!v)}
                className="size-4 rounded-sm border-slate-400 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white" />
              {t.remember}
            </Label>
            <Button type="submit" disabled={loading} className={styles.submit}>
              {loading ? <><LoginButtonSkeleton /><Loader2 className="animate-spin" />{t.loading}</> : <>{t.submit}<ArrowRight className="rtl:rotate-180" /></>}
            </Button>
          </form>
        </section>
        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} SchoolSaaS</span>
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <Headphones size={15} />
                <span>{t.help}</span>
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="end"
              sideOffset={10}
              className="w-72 rounded-2xl border border-slate-200/80 bg-white p-4 text-slate-900 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">
                  <Headphones size={16} />
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-slate-900 leading-tight">
                    Need help signing in?
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {t.contact}
                  </p>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </footer>
      </div>
    </main>
  );
}
