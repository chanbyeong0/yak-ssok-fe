export interface Medication {
  name: string;
  dosage: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  medications: Medication[];
  times: string[];
  days_of_week: number[];
  memo: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReminderCreatePayload {
  medications: Medication[];
  times: string[];
  days_of_week: number[];
  memo?: string | null;
}

export interface ReminderUpdatePayload {
  medications?: Medication[];
  times?: string[];
  days_of_week?: number[];
  memo?: string | null;
  is_active?: boolean;
}
