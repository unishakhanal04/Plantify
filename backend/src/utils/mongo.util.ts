export const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** True when MongoDB rejected a write because a unique index already holds the value. */
export const isDuplicateKeyError = (error: unknown) =>
  typeof error === "object" && error !== null && (error as { code?: unknown }).code === 11000;
