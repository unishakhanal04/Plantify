const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
export const isValidTimeZone = (timezone: string) => { try { new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(); return true; } catch { return false; } };
export const isValidDateOnly = (value: string) => { const match = DATE_ONLY.exec(value); if (!match) return false; const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))); return date.getUTCFullYear() === Number(match[1]) && date.getUTCMonth() === Number(match[2]) - 1 && date.getUTCDate() === Number(match[3]); };
export const localMidnightToUtc = (dateOnly: string, timezone: string) => {
  const match = DATE_ONLY.exec(dateOnly); if (!match || !isValidDateOnly(dateOnly) || !isValidTimeZone(timezone)) throw new Error("Invalid date or timezone");
  const desired = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const formatter = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  let guess = desired;
  for (let attempt = 0; attempt < 4; attempt += 1) { const parts = Object.fromEntries(formatter.formatToParts(new Date(guess)).filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)])); const correction = desired - Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second); if (correction === 0) return new Date(guess); guess += correction; }
  return new Date(guess);
};
