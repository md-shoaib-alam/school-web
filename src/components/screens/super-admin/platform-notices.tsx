"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Bell, 
  Users, 
  Building2, 
  History,
  CheckCircle2,
  Info,
  Send,
  Trash2,
  Loader2,
  Lightbulb,
  Eye,
  Zap,
  RotateCcw,
  Megaphone,
  X,
  FileText,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTrigger,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { 
  useTenants, 
  useGraphQLMutation, 
  useGraphQLQuery,
  SEND_GLOBAL_NOTICE,
  PLATFORM_NOTICES,
  DELETE_PLATFORM_NOTICE 
} from "@/lib/graphql/hooks";
import { formatDistanceToNow } from "date-fns";

const getNoticeDistanceToNow = (createdAt: string) => {
  try {
    const d = new Date(createdAt);
    return isNaN(d.getTime()) ? "recently" : formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return "recently";
  }
};

export function SuperAdminPlatformNotices() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetType, setTargetType] = useState("all_schools");
  const [selectedSchool, setSelectedSchool] = useState("all");
  const [sending, setSending] = useState(false);
  const [previewDismissed, setPreviewDismissed] = useState(false);
  const [showHowItWorksOnMobile, setShowHowItWorksOnMobile] = useState(false);

  const { data: tenantsData } = useTenants({ limit: 100 });
  const tenants = tenantsData?.tenants || [];

  // Fetch Real History
  const { data: historyData, isLoading: historyLoading, refetch: refetchHistory } = useGraphQLQuery<{
    platformNotices: Array<{
      id: string;
      title: string;
      content: string;
      target: string;
      isActive: boolean;
      createdAt: string;
    }>
  }>(
    ["platform-notices-history"],
    PLATFORM_NOTICES,
    { limit: 20 }
  );

  const { mutateAsync: sendNotice } = useGraphQLMutation<{ 
    sendGlobalNotice: { success: boolean; message: string } 
  }, any>(SEND_GLOBAL_NOTICE);

  const { mutateAsync: deleteNotice } = useGraphQLMutation<{
    deletePlatformNotice: { success: boolean; message: string }
  }, { id: string }>(DELETE_PLATFORM_NOTICE);

  const handleSend = async () => {
    if (!title || !body) {
      toast.error("Please fill in both title and body");
      return;
    }

    setSending(true);
    try {
      const result = await sendNotice({
        title,
        body,
        target: targetType,
        schoolId: (targetType === 'specific_school' || targetType === 'school_parents') ? selectedSchool : null
      });

      const response = result.sendGlobalNotice;

      if (response.success) {
        toast.success(response.message || "Notice sent successfully");
        setTitle("");
        setBody("");
        refetchHistory();
      } else {
        toast.error(response.message || "Failed to send notice");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred while sending notice");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const result = await deleteNotice({ id });
      if (result.deletePlatformNotice.success) {
        toast.success("Notice deleted successfully");
        refetchHistory();
      } else {
        toast.error("Failed to delete notice");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred while deleting notice");
    }
  };

  const getTargetLabel = (target: string) => {
    const labels: Record<string, string> = {
      all_schools: "All School Admins",
      specific_school: "Specific School",
      all_parents: "All Parents (Global)",
      school_parents: "School Parents",
      all_super_admins: "All Super Admins",
      everyone: "Everyone (Platform-wide)",
    };
    return labels[target] || target;
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-12">
      {/* Compact Pill Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Bell className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Platform Notices
          </h1>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-5 items-start">
        {/* Left: Compose Notice */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <div className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex items-center gap-2.5">
            <span className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
              <Megaphone className="size-4" />
            </span>
            <h2 className="text-sm font-bold text-foreground">Compose Notice</h2>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {/* Recipient Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground">Audience</Label>
                <Select value={targetType} onValueChange={setTargetType}>
                  <SelectTrigger className="h-9.5 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-700 px-3.5">
                    <div className="flex items-center gap-2 truncate">
                      <Users className="size-3.5 text-[#0D9488] shrink-0" />
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="text-xs rounded-xl">
                    <SelectItem value="all_schools">All School Admins</SelectItem>
                    <SelectItem value="specific_school">Specific School Admins</SelectItem>
                    <SelectItem value="all_parents">All Parents (Global)</SelectItem>
                    <SelectItem value="school_parents">Parents of Specific School</SelectItem>
                    <SelectItem value="all_super_admins">All Super Admins</SelectItem>
                    <SelectItem value="everyone">Everyone (Platform-wide)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(targetType === 'specific_school' || targetType === 'school_parents') && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">School</Label>
                  <Select value={selectedSchool} onValueChange={setSelectedSchool}>
                    <SelectTrigger className="h-9.5 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-700 px-3.5">
                      <div className="flex items-center gap-2 truncate">
                        <Building2 className="size-3.5 text-[#0D9488] shrink-0" />
                        <SelectValue placeholder="Select a school" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="text-xs rounded-xl">
                      {tenants.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Notice Title */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="notice-title" className="text-xs font-semibold text-muted-foreground">
                  Title
                </Label>
                <span className="text-[10.5px] text-muted-foreground tabular-nums">{title.length}/100</span>
              </div>
              <Input
                id="notice-title"
                placeholder="e.g. Scheduled Maintenance Tonight"
                maxLength={100}
                className="h-9.5 text-xs sm:text-sm rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-700 px-4"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Notice Content */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="notice-body" className="text-xs font-semibold text-muted-foreground">
                  Message
                </Label>
                <span className="text-[10.5px] text-muted-foreground tabular-nums">{body.length}/1000</span>
              </div>
              <Textarea
                id="notice-body"
                placeholder="Write the notice details..."
                maxLength={1000}
                className="min-h-[120px] text-xs sm:text-sm rounded-2xl bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-700 p-3.5 leading-relaxed resize-none"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            {/* Compact Live Banner Preview */}
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/30 p-3 flex items-center justify-between gap-3">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground shrink-0">
                Banner Preview
              </span>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-[11px] font-medium max-w-sm truncate">
                <Bell className="size-3 shrink-0" />
                <span className="truncate">{title || "Your notice title will appear here"}</span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-4 py-3.5 sm:px-5 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-4 text-xs font-semibold rounded-full border-slate-200 dark:border-zinc-700 hover:bg-slate-50 cursor-pointer"
              onClick={() => { setTitle(""); setBody(""); }}
            >
              Reset
            </Button>
            <Button
              size="sm"
              className="h-9 px-5 text-xs font-semibold rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white gap-1.5 shadow-xs cursor-pointer"
              onClick={handleSend}
              disabled={sending}
            >
              {sending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Send className="size-3.5" />
                  <span>Publish Notice</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Right: Notice History */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <div className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <History className="size-4" />
              </span>
              <h2 className="text-sm font-bold text-foreground">History</h2>
              <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums">
                {(historyData?.platformNotices || []).length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => refetchHistory()}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-full border border-slate-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[11px] font-semibold text-muted-foreground hover:text-[#0F766E] hover:bg-[#E6F4F1]/50 transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3" />
              <span>Refresh</span>
            </button>
          </div>

          {historyLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-2 pb-3 border-b border-slate-100 dark:border-zinc-800 last:border-none">
                  <Skeleton className="h-3.5 w-36 rounded-full" />
                  <Skeleton className="h-3 w-full rounded-full" />
                  <Skeleton className="h-3 w-24 rounded-full" />
                </div>
              ))}
            </div>
          ) : (historyData?.platformNotices || []).length === 0 ? (
            <div className="py-14 px-4 text-center flex flex-col items-center justify-center">
              <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center mb-2.5">
                <FileText className="size-5" />
              </div>
              <p className="text-sm font-bold text-foreground">No notices yet</p>
              <p className="text-xs text-muted-foreground mt-0.5">Published notices appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/80 max-h-[480px] overflow-y-auto">
              {historyData?.platformNotices.map((notice) => (
                <div key={notice.id} className="group px-4 py-3.5 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-[13px] font-bold text-foreground leading-snug truncate">
                      {notice.title}
                    </p>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button
                          type="button"
                          className="size-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
                          title="Delete Notice"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-3xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-base font-bold">Delete Notice</AlertDialogTitle>
                          <AlertDialogDescription className="text-xs">
                            Delete <strong className="text-foreground">{notice.title}</strong>? It will be removed from all user dashboards immediately.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-2">
                          <AlertDialogCancel className="rounded-full text-xs font-medium">Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-semibold"
                            onClick={() => handleDelete(notice.id)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <p className="text-[11.5px] text-muted-foreground line-clamp-2 leading-relaxed">
                    {notice.content}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1 text-[10.5px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1]/70 dark:bg-[#0D9488]/15 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 font-semibold">
                      <Users className="size-2.5" />
                      {getTargetLabel(notice.target)}
                    </span>
                    <span suppressHydrationWarning>
                      {getNoticeDistanceToNow(notice.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

