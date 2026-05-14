import { api } from "@/lib/api/axios";
import type {
  Reminder,
  ReminderCreatePayload,
  ReminderUpdatePayload,
} from "@/features/reminders/types";

export async function listReminders(): Promise<Reminder[]> {
  const response = await api.get<Reminder[]>("/reminders");
  return response.data;
}

export async function getReminder(reminderId: string): Promise<Reminder> {
  const response = await api.get<Reminder>(`/reminders/${reminderId}`);
  return response.data;
}

export async function createReminder(
  payload: ReminderCreatePayload,
): Promise<Reminder> {
  const response = await api.post<Reminder>("/reminders", payload);
  return response.data;
}

export async function updateReminder(
  reminderId: string,
  payload: ReminderUpdatePayload,
): Promise<Reminder> {
  const response = await api.patch<Reminder>(
    `/reminders/${reminderId}`,
    payload,
  );
  return response.data;
}

export async function deleteReminder(reminderId: string): Promise<void> {
  await api.delete(`/reminders/${reminderId}`);
}
