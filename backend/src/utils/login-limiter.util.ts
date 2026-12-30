import { HttpException } from "../exceptions/http-exception";

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

// Kept in memory: enough for one server, and it resets when the server restarts.
const attempts = new Map<string, { count: number; resetAt: number }>();

/** Counts a login attempt for this email, and refuses it after too many in a row. */
export const countLoginAttempt = (email: string) => {
  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key);
  }

  const entry = attempts.get(email) ?? { count: 0, resetAt: now + WINDOW_MS };
  if (entry.count >= MAX_ATTEMPTS) {
    const minutes = Math.ceil((entry.resetAt - now) / 60_000);
    throw new HttpException(429, `Too many attempts. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`);
  }
  entry.count += 1;
  attempts.set(email, entry);
};

export const clearLoginAttempts = (email: string) => attempts.delete(email);
