import { useMemo, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import {
  createReminder,
  updateReminder,
} from "@/features/reminders/api/reminders";
import type { Medication, Reminder } from "@/features/reminders/types";

import styles from "./ReminderForm.module.css";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DEFAULT_DOSAGE = "1정";

interface MedicationDraft {
  name: string;
  dosage: string;
}

interface ReminderFormProps {
  onSuccess?: (reminder: Reminder) => void;
  submitLabel?: ReactNode;
  secondaryAction?: ReactNode;
  defaultMedications?: MedicationDraft[];
  defaultTimes?: string[];
  defaultDaysOfWeek?: number[];
  defaultMemo?: string;
  /**
   * If provided, the form submits an update against the matching reminder
   * instead of creating a new one.
   */
  reminderId?: string;
}

function makeEmptyMedication(): MedicationDraft {
  return { name: "", dosage: DEFAULT_DOSAGE };
}

export function ReminderForm({
  onSuccess,
  submitLabel,
  secondaryAction,
  defaultMedications,
  defaultTimes = ["09:00"],
  defaultDaysOfWeek,
  defaultMemo = "",
  reminderId,
}: ReminderFormProps) {
  const isEditMode = Boolean(reminderId);
  const resolvedSubmitLabel =
    submitLabel ?? (isEditMode ? "변경사항 저장하기" : "복약 시간 저장하기");

  const [medications, setMedications] = useState<MedicationDraft[]>(
    () => defaultMedications ?? [makeEmptyMedication()],
  );
  const [times, setTimes] = useState<string[]>(defaultTimes);
  const [selectedDays, setSelectedDays] = useState<Set<number>>(
    () => new Set(defaultDaysOfWeek ?? []),
  );
  const [memo, setMemo] = useState(defaultMemo);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [timeError, setTimeError] = useState<string | null>(null);
  const [medicationError, setMedicationError] = useState<string | null>(null);

  const hasInvalidTime = useMemo(
    () => times.some((time) => time !== "" && !TIME_PATTERN.test(time)),
    [times],
  );

  function handleMedicationChange(
    index: number,
    field: keyof MedicationDraft,
    value: string,
  ) {
    setMedicationError(null);
    setMedications((prev) =>
      prev.map((med, i) => (i === index ? { ...med, [field]: value } : med)),
    );
  }

  function handleAddMedication() {
    setMedications((prev) => [...prev, makeEmptyMedication()]);
  }

  function handleRemoveMedication(index: number) {
    setMedications((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== index),
    );
  }

  function handleTimeChange(index: number, value: string) {
    setTimeError(null);
    setTimes((prev) => prev.map((t, i) => (i === index ? value : t)));
  }

  function handleAddTime() {
    setTimes((prev) => [...prev, ""]);
  }

  function handleRemoveTime(index: number) {
    setTimes((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }

  function toggleDay(day: number) {
    setSelectedDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setTimeError(null);
    setMedicationError(null);

    const cleanedMedications: Medication[] = [];
    const seenNames = new Set<string>();
    for (const med of medications) {
      const name = med.name.trim();
      if (!name) continue;
      if (seenNames.has(name)) {
        setMedicationError(`"${name}" 약이 중복되어 있어요`);
        return;
      }
      seenNames.add(name);
      cleanedMedications.push({
        name,
        dosage: med.dosage.trim() || DEFAULT_DOSAGE,
      });
    }
    if (cleanedMedications.length === 0) {
      setMedicationError("약을 최소 1개 이상 입력해주세요");
      return;
    }

    const cleanedTimes = times.map((t) => t.trim()).filter((t) => t.length > 0);
    if (cleanedTimes.length === 0) {
      setTimeError("복약 시간을 최소 1개 이상 입력해주세요");
      return;
    }
    if (cleanedTimes.some((t) => !TIME_PATTERN.test(t))) {
      setTimeError("시간은 HH:MM (24시간) 형식으로 입력해주세요");
      return;
    }

    const payload = {
      medications: cleanedMedications,
      times: cleanedTimes,
      days_of_week: Array.from(selectedDays).sort((a, b) => a - b),
      memo: memo.trim() || null,
    };

    setSubmitting(true);
    try {
      const reminder = reminderId
        ? await updateReminder(reminderId, payload)
        : await createReminder(payload);
      onSuccess?.(reminder);
    } catch (error) {
      const message =
        (error as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "복약 시간을 저장하지 못했어요";
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fields}>
        <Field
          label="약 목록"
          helper="같은 시간에 함께 복용할 약을 모두 추가해보세요"
          error={medicationError ?? undefined}
        >
          {() => (
            <div className={styles.medicationList}>
              {medications.map((med, index) => (
                <div key={index} className={styles.medicationRow}>
                  <Input
                    className={styles.medicationName}
                    placeholder="약 이름 (예: 혈압약)"
                    value={med.name}
                    onChange={(e) =>
                      handleMedicationChange(index, "name", e.target.value)
                    }
                    maxLength={50}
                    required={index === 0}
                  />
                  <Input
                    className={styles.medicationDosage}
                    placeholder={DEFAULT_DOSAGE}
                    value={med.dosage}
                    onChange={(e) =>
                      handleMedicationChange(index, "dosage", e.target.value)
                    }
                    maxLength={20}
                    aria-label="용량"
                  />
                  <button
                    type="button"
                    className={styles.rowRemove}
                    onClick={() => handleRemoveMedication(index)}
                    disabled={medications.length <= 1}
                    aria-label="약 삭제"
                  >
                    삭제
                  </button>
                </div>
              ))}
              <button
                type="button"
                className={styles.addButton}
                onClick={handleAddMedication}
              >
                + 약 추가
              </button>
            </div>
          )}
        </Field>

        <Field
          label="복약 시간"
          helper="여러 시간을 추가할 수 있어요 (24시간 표기)"
          error={timeError ?? undefined}
        >
          {() => (
            <div className={styles.timeList}>
              {times.map((time, index) => (
                <div key={index} className={styles.timeRow}>
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => handleTimeChange(index, e.target.value)}
                    required
                    invalid={time !== "" && !TIME_PATTERN.test(time)}
                  />
                  <button
                    type="button"
                    className={styles.rowRemove}
                    onClick={() => handleRemoveTime(index)}
                    disabled={times.length <= 1}
                    aria-label="시간 삭제"
                  >
                    삭제
                  </button>
                </div>
              ))}
              <button
                type="button"
                className={styles.addButton}
                onClick={handleAddTime}
              >
                + 시간 추가
              </button>
            </div>
          )}
        </Field>

        <Field
          label="요일"
          helper="선택하지 않으면 매일 알림을 보내요"
          optional
        >
          {() => (
            <div className={styles.daysGroup} role="group" aria-label="요일 선택">
              {DAY_LABELS.map((label, index) => {
                const active = selectedDays.has(index);
                return (
                  <button
                    key={label}
                    type="button"
                    className={`${styles.dayChip} ${active ? styles.dayChipActive : ""}`}
                    onClick={() => toggleDay(index)}
                    aria-pressed={active}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </Field>

        <Field label="메모" helper="복용 시 주의사항이 있다면 적어두세요" optional>
          {({ inputId, describedBy }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              placeholder="식후 30분 등"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              maxLength={200}
            />
          )}
        </Field>
      </div>

      {serverError ? <p className={styles.serverError}>{serverError}</p> : null}

      <Button
        type="submit"
        variant="coral"
        size="lg"
        fullWidth
        isLoading={submitting}
        disabled={hasInvalidTime}
      >
        {resolvedSubmitLabel}
      </Button>

      {secondaryAction}
    </form>
  );
}
