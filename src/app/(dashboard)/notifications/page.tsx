"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendEmailNotification } from "@/libs/actions/notification.actions";

export default function NotificationsPage() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const onSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!to.trim() || !subject.trim() || !message.trim()) {
      toast.error("To, Subject, and Message are required.");
      return;
    }

    setSending(true);
    try {
      const res = await sendEmailNotification({
        to: to.trim(),
        subject: subject.trim(),
        text: message.trim(),
        html: `<p>${message.trim().replace(/\n/g, "<br />")}</p>`,
      });

      if (res?.success) {
        toast.success("Notification email sent.");
        setTo("");
        setSubject("");
        setMessage("");
      } else {
        toast.error(res?.message || "Failed to send notification email.");
      }
    } catch (err: unknown) {
      const maybeAxios = err as { response?: { data?: { message?: string } }; message?: string };
      const serverMessage =
        maybeAxios?.response?.data?.message ||
        maybeAxios?.message ||
        "Failed to send notification email.";
      toast.error(serverMessage);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-gray-900">Notifications</h1>
      <p className="text-sm text-gray-600 mt-1">
        Send email notifications via the notification service.
      </p>

      <form onSubmit={onSend} className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">To</label>
          <Input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="customer@example.com"
            type="email"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Subject</label>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Message</label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message..."
            rows={6}
          />
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={sending}>
            {sending ? "Sending..." : "Send Email"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={sending}
            onClick={() => {
              setTo("");
              setSubject("");
              setMessage("");
            }}
          >
            Clear
          </Button>
        </div>
      </form>
    </div>
  );
}
