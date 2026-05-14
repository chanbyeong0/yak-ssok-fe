/**
 * Best-effort client-side phone formatter. The backend re-normalizes to
 * E.164 with phonenumbers, so this exists purely for UX nicety.
 */
export function formatKoreanPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length <= 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
}

export function stripPhoneFormatting(input: string): string {
  return input.replace(/\s+/g, "").trim();
}
