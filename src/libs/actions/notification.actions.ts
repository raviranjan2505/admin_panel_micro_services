import axiosInstance from "../axiosInstance";

export type NotificationItem = {
  id: number;
  type: string;
  title: string;
  message: string;
  link: string | null;
  recipientKind: string;
  recipientValue: string;
  actorUserId: number | null;
  actorRole: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  isRead: boolean;
};

export async function listNotifications(limit = 50): Promise<NotificationItem[]> {
  try {
    const res = await axiosInstance.get("/v1/notification", { params: { limit } });
    return Array.isArray(res.data?.data) ? (res.data.data as NotificationItem[]) : [];
  } catch (error) {
    console.error("LIST_NOTIFICATIONS_ERROR", error);
    return [];
  }
}

export async function getUnreadNotificationCount(): Promise<number> {
  try {
    const res = await axiosInstance.get("/v1/notification/unread-count");
    return Number(res.data?.data?.unread ?? 0);
  } catch (error) {
    console.error("GET_UNREAD_NOTIFICATION_COUNT_ERROR", error);
    return 0;
  }
}

export async function markNotificationRead(id: string | number): Promise<boolean> {
  try {
    const res = await axiosInstance.patch(`/v1/notification/${id}/read`);
    return !!res.data?.success;
  } catch (error) {
    console.error("MARK_NOTIFICATION_READ_ERROR", error);
    return false;
  }
}

export async function markAllNotificationsRead(): Promise<boolean> {
  try {
    const res = await axiosInstance.patch("/v1/notification/read-all");
    return !!res.data?.success;
  } catch (error) {
    console.error("MARK_ALL_NOTIFICATIONS_READ_ERROR", error);
    return false;
  }
}
