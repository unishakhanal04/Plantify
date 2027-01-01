import { createHash, randomBytes } from "crypto";

export const RESET_LINK_MINUTES = 30;
export const RESET_LINK_ERROR = "This link has expired or was already used. Please ask for a new one.";

export const createResetToken = () => randomBytes(32).toString("base64url");

// The token is long and random, so a fast hash is enough. Passwords still use bcrypt.
export const hashResetToken = (token: string) => createHash("sha256").update(token).digest("hex");

const MAX_REQUESTS = 3;
const WINDOW_MS = 15 * 60 * 1000;

// Kept in memory, like the sign-in limit.
const requests = new Map<string, { count: number; resetAt: number }>();

/** Returns false after too many requests for one email, so nobody's inbox can be flooded. */
export const allowResetRequest = (email: string) => {
  const now = Date.now();
  for (const [key, entry] of requests) {
    if (entry.resetAt <= now) requests.delete(key);
  }

  const entry = requests.get(email) ?? { count: 0, resetAt: now + WINDOW_MS };
  entry.count += 1;
  requests.set(email, entry);
  return entry.count <= MAX_REQUESTS;
};
