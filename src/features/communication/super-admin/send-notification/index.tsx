"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Send,
  BellRing,
  Info,
  Smartphone,
  Link2,
  Wifi,
  Image as ImageIcon
} from "lucide-react";
import { toast } from "sonner";
import { graphqlMutate } from "@/lib/graphql/core";

export function SendNotificationScreen() {
  const [token, setToken] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!token || !title || !body) {
      toast.error("Please fill in Token, Title, and Message");
      return;
    }

    setSending(true);
    try {
      const mutation = `
        mutation SendDirectPush($token: String!, $title: String!, $body: String!, $link: String, $imageUrl: String) {
          sendDirectPush(token: $token, title: $title, body: $body, link: $link, imageUrl: $imageUrl) {
            success
            message
          }
        }
      `;

      const result = await graphqlMutate<{ sendDirectPush: { success: boolean; message: string } }>(
        mutation,
        {
          token,
          title,
          body,
          link: link || undefined,
          imageUrl: imageUrl || undefined,
        }
      );

      if (result.sendDirectPush.success) {
        toast.success(result.sendDirectPush.message || "Push notification sent successfully!");
        setTitle("");
        setBody("");
        setLink("");
        setImageUrl("");
      } else {
        toast.error(result.sendDirectPush.message || "Failed to send push notification");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred while sending notification");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <BellRing className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Send Push Notification
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 items-start">
        <Card className="lg:col-span-2 py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold">Compose Direct Push</CardTitle>
            <CardDescription className="text-xs">Send a test notification to a single FCM device token.</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="token" className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <Smartphone className="size-3.5 text-[#0D9488]" />
                Device Registration Token *
              </Label>
              <Input
                id="token"
                placeholder="Paste FCM device token..."
                className="h-9.5 rounded-full px-4 text-xs sm:text-sm"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-xs font-semibold text-muted-foreground">Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g. System Alert"
                  className="h-9.5 rounded-full px-4 text-xs sm:text-sm"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="link" className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Link2 className="size-3.5 text-[#0D9488]" />
                  Redirect URL (Optional)
                </Label>
                <Input
                  id="link"
                  placeholder="https://localhost:3000/dashboard"
                  className="h-9.5 rounded-full px-4 text-xs sm:text-sm"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="imageUrl" className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <ImageIcon className="size-3.5 text-[#0D9488]" />
                Image URL (Optional)
              </Label>
              <Input
                id="imageUrl"
                placeholder="https://example.com/image.png"
                className="h-9.5 rounded-full px-4 text-xs sm:text-sm"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="body" className="text-xs font-semibold text-muted-foreground">Message Body *</Label>
              <Textarea
                id="body"
                placeholder="Type the message body..."
                className="min-h-[96px] rounded-2xl text-xs sm:text-sm resize-none"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-4 rounded-full text-xs font-semibold cursor-pointer"
                onClick={() => { setToken(""); setTitle(""); setBody(""); setLink(""); setImageUrl(""); }}
              >
                Reset
              </Button>
              <Button
                size="sm"
                className="h-9 px-5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold gap-1.5 shadow-xs cursor-pointer"
                onClick={handleSend}
                disabled={sending}
              >
                {sending ? "Sending..." : "Send Notification"}
                <Send className="size-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
                <Info className="size-3.5" />
              </span>
              How to Test
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3 text-xs text-muted-foreground leading-relaxed">
            <p>1. Allow notification permission in your browser.</p>
            <p>2. Copy your FCM device token from the browser console.</p>
            <p>3. Paste the token, fill in the message, and send.</p>
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                <Wifi className="size-3" />
                Ephemeral Delivery
              </div>
              <ul className="space-y-1 list-disc pl-4 text-[11.5px]">
                <li>No database record is created.</li>
                <li>Sent directly via Firebase API.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
