import axiosInstance from "../axiosInstance";

export type SendEmailNotificationPayload = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

export async function sendEmailNotification(payload: SendEmailNotificationPayload) {
  const res = await axiosInstance.post("/v1/notification/send-email", payload);
  return res.data;
}

