"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
} from "@/libs/actions/notification.actions";

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[] | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = async () => {
    const [items, unread] = await Promise.all([
      listNotifications(),
      getUnreadNotificationCount(),
    ]);
    setNotifications(items);
    setUnreadCount(unread);
  };

  useEffect(() => {
    void loadNotifications();
  }, []);

  const handleOpen = async (notification: NotificationItem) => {
    if (!notification.isRead) {
      await markNotificationRead(notification.id);
      setNotifications((current) =>
        current?.map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item
        ) ?? current
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    }

    if (notification.link) {
      router.push(notification.link);
    }
  };

  const formatTimestamp = (value: string) => {
    try {
      return new Date(value).toLocaleString();
    } catch {
      return value;
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Notifications</h1>
            <p className="mt-1 text-sm text-gray-600">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}` : "All caught up"}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={markingAll || unreadCount === 0}
            onClick={async () => {
              setMarkingAll(true);
              const ok = await markAllNotificationsRead();
              if (ok) {
                setNotifications((current) => current?.map((item) => ({ ...item, isRead: true })) ?? current);
                setUnreadCount(0);
              }
              setMarkingAll(false);
            }}
          >
            {markingAll ? "Marking..." : "Mark All Read"}
          </Button>
        </div>
      </div>

      {notifications === null ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500 shadow-sm">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
          <Bell className="mx-auto h-8 w-8 text-gray-400" />
          <p className="mt-3 text-sm text-gray-600">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => void handleOpen(notification)}
              className={`w-full rounded-xl border p-4 text-left shadow-sm transition hover:shadow-md ${
                notification.isRead ? "border-gray-200 bg-white" : "border-blue-200 bg-blue-50/50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{notification.title}</p>
                  <p className="mt-1 text-sm text-gray-600">{notification.message}</p>
                  <p className="mt-2 text-xs text-gray-500">{formatTimestamp(notification.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!notification.isRead && <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />}
                  {notification.link && <ExternalLink className="h-4 w-4 text-gray-400" />}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
