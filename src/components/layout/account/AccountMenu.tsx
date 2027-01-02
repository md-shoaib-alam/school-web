"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  ArrowLeftRight,
  Check,
  ChevronRight,
  CreditCard,
  KeyRound,
  LifeBuoy,
  LogOut,
  MoreVertical,
  Plus,
  Settings as SettingsIcon,
  SunMedium,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { HoverList } from "@/components/shared/hover-list";
import { MOVE, prefersReducedMotion, timing } from "@/lib/motion";
import { roleColors, roleLabels } from "../nav-config";
import { MoonIcon } from "../theme-toggle";
import { AddAccountDialog } from "./AddAccountDialog";
import { AccountSubmenuSheet, type SubmenuKind } from "./AccountSubmenuSheet";
import { SignoutConfirmDialog, type SignoutMode } from "./SignoutConfirmDialog";
import { revokeSession } from "@/lib/api";
import { useTenantResolution } from "@/lib/graphql/hooks/platform.hooks";
import { schoolPlanName } from "@/features/billing/lib/school-subscription";
import { toast } from "sonner";
import {
  beginAccountSwitch,
  dashboardHref,
  getActiveAccount,
  listAccounts,
  MAX_ACCOUNTS,
  removeAccount as dropVaultAccount,
  setActiveAccount,
  useAppStore,
  type AppUser,
  type StoredAccount,
} from "@/store/use-app-store";

interface AccountMenuProps {
  currentUser: AppUser;
  initials: string;
  onNavigate: (screen: string) => void;
  onPasswordChange: () => void;
}

/** The avatar keeps saying who you are now that the name and role text are gone from the header. */
const roleRings: Record<AppUser["role"], string> = {
  super_admin: "ring-blue-500/25",
  admin: "ring-emerald-500/25",
  teacher: "ring-blue-500/25",
  staff: "ring-orange-500/25",
  student: "ring-violet-500/25",
  parent: "ring-amber-500/25",
};

const APPEARANCE_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

/**
 * Submenus open sideways, and on a phone there is no sideways room — the account switcher
 * opens as its own sheet instead.
 */
function useIsCompact() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const sync = () => setCompact(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return compact;
}


export function AccountMenu({ currentUser, initials, onNavigate, onPasswordChange }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const [hoveredTheme, setHoveredTheme] = useState<"light" | "dark" | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [accounts, setAccounts] = useState<StoredAccount[]>(() => listAccounts());
  const [pending, setPending] = useState<{ mode: SignoutMode; account: StoredAccount } | null>(null);
  const [sheet, setSheet] = useState<SubmenuKind | null>(null);
  const [busy, setBusy] = useState(false);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const logout = useAppStore(store => store.logout);
  const currentTenantSlug = useAppStore(store => store.currentTenantSlug);
  const compact = useIsCompact();

  const activeId = getActiveAccount()?.user.id ?? currentUser.id;
  // What is on screen, for both the trigger's glyph and the Light/Dark toggle state.
  const resolved = (resolvedTheme || theme) === "dark" ? "dark" : "light";
  const activeThemePillRef = useRef<HTMLSpanElement>(null);
  const prevResolvedRef = useRef<"light" | "dark">(resolved);

  // `next-themes` sets `disableTransitionOnChange`, which injects `transition: none !important`
  // during theme swaps. Use the Web Animations API with the app's shared spring so the active pill
  // still slides smoothly every time.
  useEffect(() => {
    const pill = activeThemePillRef.current;
    const prev = prevResolvedRef.current;
    prevResolvedRef.current = resolved;
    if (!pill || prev === resolved || prefersReducedMotion()) return;
    const from = prev === "dark" ? "translateX(100%)" : "translateX(0%)";
    const to = resolved === "dark" ? "translateX(100%)" : "translateX(0%)";
    pill.getAnimations().forEach((animation) => animation.cancel());
    pill.animate([{ transform: from }, { transform: to }], timing(MOVE));
  }, [resolved]);
  const isAdmin = currentUser.role === "admin";
  const isSuperAdmin = currentUser.role === "super_admin";
  const { data: resolvedTenant } = useTenantResolution(
    isAdmin ? (currentTenantSlug || currentUser.tenantSlug || undefined) : undefined,
  );
  const planLabel = resolvedTenant?.plan
    ? schoolPlanName(resolvedTenant.plan).replace(/\s+Plan$/i, "")
    : "";

  const syncAccounts = (next: boolean) => {
    setOpen(next);
    if (next) setAccounts(listAccounts());
  };

  const switchTo = (account: StoredAccount) => {
    if (account.user.id === activeId) {
      setOpen(false);
      return;
    }
    if (!setActiveAccount(account.user.id)) return;
    // Tells the page we are about to land on to animate over its own boot.
    beginAccountSwitch(account.user);
    // A full reload is what keeps the previous account's cached queries from being read as this
    // one's. Two accounts of the same school land on the same path, where assigning href can be
    // treated as a no-op, so ask for the reload outright in that case.
    const href = dashboardHref(account.user);
    if (href === window.location.pathname) window.location.reload();
    else window.location.assign(href);
  };

  const askSignOut = () => {
    const active = accounts.find((each) => each.user.id === activeId) ?? {
      user: currentUser,
      token: "",
      refreshToken: "",
      addedAt: 0,
    };
    setPending({ mode: "logout", account: active });
  };

  const askRemove = (account: StoredAccount) => {
    // The dropdown would otherwise keep focus, so hand the screen over to the dialog.
    setOpen(false);
    setPending({ mode: "remove", account });
  };

  const openSheet = (kind: SubmenuKind) => {
    setOpen(false);
    setSheet(kind);
  };

  const confirmPending = async () => {
    if (!pending) return;
    if (pending.mode === "logout") {
      window.location.href = logout() ?? "/";
      return;
    }

    setBusy(true);
    await revokeSession(pending.account.token, pending.account.refreshToken);
    dropVaultAccount(pending.account.user.id);
    setAccounts(listAccounts());
    setBusy(false);
    setPending(null);
    toast.success(`${pending.account.user.name} is no longer signed in on this browser.`);
  };

  const renderAccountRow = (account: StoredAccount, isActive: boolean) => (
    <DropdownMenuItem
      key={account.user.id}
      className="gap-2.5 rounded-lg py-2"
      onSelect={() => switchTo(account)}
    >
      <Avatar className="size-7">
        <AvatarImage src={account.user.avatar} alt={account.user.name} className="object-cover" />
        <AvatarFallback className={cn("text-[10px] font-bold text-white", roleColors[account.user.role])}>
          {account.user.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
        </AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs font-semibold">{account.user.name}</span>
        <span className="truncate text-[11px] text-muted-foreground">
          {account.user.tenantName || roleLabels[account.user.role]}
        </span>
      </span>
      {isActive ? (
        <Check className="ml-auto size-4 text-blue-600 dark:text-blue-400" />
      ) : (
        <span
          role="button"
          tabIndex={-1}
          aria-label={`Remove ${account.user.name} from this browser`}
          title={`Remove ${account.user.name} from this browser`}
          className="ml-auto -mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
          onClick={(event) => {
            // Without this the row's own select fires first and switches to the account instead.
            event.preventDefault();
            event.stopPropagation();
            askRemove(account);
          }}
        >
          <MoreVertical className="size-4" />
        </span>
      )}
    </DropdownMenuItem>
  );

  const renderAddAccountItem = () => (
    <DropdownMenuItem
      className="gap-2 rounded-lg text-xs font-medium"
      onSelect={() => {
        setOpen(false);
        setAddOpen(true);
      }}
    >
      <Plus className="size-4 text-blue-600 dark:text-blue-400" />
      Add account
    </DropdownMenuItem>
  );

  return (
    <>
      <DropdownMenu open={open} onOpenChange={syncAccounts}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            aria-label={`Account menu, ${currentUser.name}`}
            className="size-9 sm:size-11 p-0 rounded-full bg-transparent hover:bg-transparent focus-visible:ring-0 shrink-0 flex items-center justify-center cursor-pointer group"
          >
            <Avatar
              className={cn(
                "size-8 sm:size-9 cursor-pointer shadow-xs ring-2 transition-transform group-hover:scale-105",
                roleRings[currentUser.role],
              )}
            >
              <AvatarImage src={currentUser.avatar} alt={currentUser.name} className="object-cover" />
              <AvatarFallback
                className={cn("text-white text-[11px] sm:text-xs font-bold", roleColors[currentUser.role])}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          collisionPadding={10}
          className="mt-2 w-[min(18rem,calc(100vw-1.25rem))] rounded-2xl border-0 bg-transparent p-0 shadow-none"
        >
          {/* The card: who is signed in, then the account's entries. */}
          <HoverList className="rounded-2xl border bg-popover p-1.5 shadow-xl shadow-black/10">
            <div className="mb-1 flex items-center gap-2.5 rounded-xl bg-muted p-2.5">
              <Avatar className="size-9 ring-2 ring-white dark:ring-border shadow-xs">
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} className="object-cover" />
                <AvatarFallback className={cn("text-xs font-bold text-white", roleColors[currentUser.role])}>
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col space-y-0.5">
                <p className="truncate text-sm font-semibold text-foreground">{currentUser.name}</p>
                <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
              </div>
            </div>

            <DropdownMenuItem className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium" onSelect={() => onNavigate("profile")}>
              <User className="size-4 text-muted-foreground" />
              My Profile
            </DropdownMenuItem>

            <div
              data-hover-row
              className="group flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
            >
              {resolved === "dark" ? (
                <MoonIcon className="size-4 text-muted-foreground" strokeWidth={1.9} />
              ) : (
                <SunMedium className="size-4 text-muted-foreground" strokeWidth={1.9} />
              )}
              <span>Appearance</span>
              <div
                role="group"
                aria-label="Appearance"
                onPointerLeave={() => setHoveredTheme(null)}
                className="relative ml-auto grid grid-cols-2 items-center rounded-full border border-foreground/10 bg-foreground/[0.06] p-0.5 transition-colors group-hover:border-foreground/15 group-hover:bg-foreground/[0.08] dark:border-white/15 dark:bg-white/[0.07] dark:group-hover:border-white/25 dark:group-hover:bg-white/[0.1]"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-foreground/10 transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-white/15",
                    hoveredTheme === "dark" ? "translate-x-full" : "translate-x-0",
                    hoveredTheme && hoveredTheme !== resolved ? "opacity-100" : "opacity-0",
                  )}
                />
                <span
                  ref={activeThemePillRef}
                  aria-hidden="true"
                  style={{ transform: resolved === "dark" ? "translateX(100%)" : "translateX(0%)" }}
                  className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-brand shadow-xs will-change-transform"
                />
                {APPEARANCE_OPTIONS.map(({ value, label }) => {
                  const active = resolved === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      onPointerEnter={() => setHoveredTheme(value)}
                      onFocus={() => setHoveredTheme(value)}
                      onBlur={() => setHoveredTheme(null)}
                      onClick={(event) => {
                        event.stopPropagation();
                        setTheme(value);
                      }}
                      className={cn(
                        "relative z-10 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none transition-colors duration-200 cursor-pointer",
                        active
                          ? "text-brand-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <DropdownMenuItem className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium" onSelect={onPasswordChange}>
              <KeyRound className="size-4 text-muted-foreground" />
              Change Password
            </DropdownMenuItem>

            {(isAdmin || isSuperAdmin) && (
              <>
                <DropdownMenuSeparator className="my-1" />
                {isAdmin && (
                  <DropdownMenuItem className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium" onSelect={() => onNavigate("school-subscription")}>
                    <CreditCard className="size-4 text-muted-foreground" />
                    <span>Plan &amp; billing</span>
                    {planLabel && (
                      <span className="ml-auto text-xs font-normal text-muted-foreground">
                        {planLabel}
                      </span>
                    )}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium" onSelect={() => onNavigate(isSuperAdmin ? "settings" : "school-settings")}>
                  <SettingsIcon className="size-4 text-muted-foreground" />
                  {isSuperAdmin ? "Platform Settings" : "School Settings"}
                </DropdownMenuItem>
              </>
            )}

            <DropdownMenuSeparator className="my-1" />
            <DropdownMenuItem className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium" onSelect={() => onNavigate(isSuperAdmin ? "settings" : "tickets")}>
              <LifeBuoy className="size-4 text-muted-foreground" />
              Help &amp; Support
            </DropdownMenuItem>
          </HoverList>

          {/* The ledge: the two actions that leave or change the account you are on. */}
          <HoverList className="mt-1 rounded-2xl border bg-popover p-1.5 shadow-lg shadow-black/5">
            {compact ? (
              <DropdownMenuItem
                className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium"
                onSelect={() => openSheet("accounts")}
              >
                <ArrowLeftRight className="size-4 text-muted-foreground" />
                Switch account
                <span className="ml-auto text-[10px] font-semibold text-muted-foreground">
                  {accounts.length}/{MAX_ACCOUNTS}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </DropdownMenuItem>
            ) : (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium">
                  <ArrowLeftRight className="size-4 text-muted-foreground" />
                  Switch account
                  <span className="ml-auto text-[10px] font-semibold text-muted-foreground">
                    {accounts.length}/{MAX_ACCOUNTS}
                  </span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-64">
                  <HoverList>
                    {accounts.map((account) => renderAccountRow(account, account.user.id === activeId))}
                    <DropdownMenuSeparator className="my-1" />
                    {renderAddAccountItem()}
                  </HoverList>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}

            <DropdownMenuItem
              variant="destructive"
              className="gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/30"
              onSelect={askSignOut}
            >
              <LogOut className="size-4" />
              Log out
            </DropdownMenuItem>

          </HoverList>
        </DropdownMenuContent>
      </DropdownMenu>

      <AccountSubmenuSheet
        kind={sheet}
        onClose={() => setSheet(null)}
        accounts={accounts}
        activeId={activeId}
        onPickAccount={(account) => { setSheet(null); switchTo(account); }}
        onAskRemove={(account) => { setSheet(null); askRemove(account); }}
        onAddAccount={() => { setSheet(null); setOpen(false); setAddOpen(true); }}
      />

      <SignoutConfirmDialog
        open={pending !== null}
        onOpenChange={(next) => { if (!next) setPending(null); }}
        mode={pending?.mode ?? "logout"}
        name={pending?.account.user.name ?? currentUser.name}
        others={Math.max(0, accounts.length - 1)}
        busy={busy}
        onConfirm={() => void confirmPending()}
      />

      <AddAccountDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        currentName={currentUser.name}
      />
    </>
  );
}
