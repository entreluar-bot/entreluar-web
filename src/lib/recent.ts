export function isRecent(date?: string, now = Date.now()) {
  const age = now - Date.parse(date || "");
  return age >= 0 && age < 14 * 24 * 60 * 60 * 1000;
}
