"use client";

import { useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import NotificationComposer from "@/components/admin/NotificationComposer";
import { useBroadcastNotificationMutation } from "@/features/notifications/notificationsApiSlice";

export default function AdminNotifyPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState("");
  const [broadcast, { isLoading }] = useBroadcastNotificationMutation();

  const handleSend = async () => {
    if (!title.trim()) {
      toast.error("Please enter a title.");
      return;
    }

    try {
      const result = await broadcast({
        title: title.trim(),
        body: body.trim(),
        image: image || undefined,
      }).unwrap();
      toast.success(
        `Broadcast sent to ${result?.sent ?? 0} device(s).`,
      );
      setTitle("");
      setBody("");
      setImage("");
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send broadcast.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <Card className="bg-[#fff7] border-theme-gold/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-slate-900">Compose</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="notify-title" className="text-sm font-medium text-slate-700">
              Title
            </label>
            <Input
              id="notify-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Announcement title"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="notify-body" className="text-sm font-medium text-slate-700">
              Body
            </label>
            <Textarea
              id="notify-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write your message..."
              rows={4}
            />
          </div>

          <div className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Image</span>
            <NotificationComposer value={image} onChange={setImage} />
          </div>

          <Button
            type="button"
            onClick={handleSend}
            disabled={isLoading || !title.trim()}
            className="w-full bg-theme-gold hover:bg-theme-gold/90"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Sending...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Send className="h-4 w-4" />
                Broadcast notification
              </span>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
