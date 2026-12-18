export function isContactPhone(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 30 || !/^\+?[0-9 ()-]+$/.test(value.trim())) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}
