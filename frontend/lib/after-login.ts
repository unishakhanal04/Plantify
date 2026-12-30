const KEY = "plantify-after-login";

/** Remembers the page a visitor was trying to open, through sign-in or sign-up in this tab. */
export const rememberDestination = (path: string) => {
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    // Storage is blocked: they land on their usual first page after signing in.
  }
};

/** Where to go after signing in. The remembered page is used once, and only if this account may open it. */
export const takeLoginDestination = (isAdmin: boolean) => {
  const home = isAdmin ? "/admin" : "/dashboard";
  try {
    const path = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return path?.startsWith("/") && path.startsWith("/admin") === isAdmin ? path : home;
  } catch {
    return home;
  }
};
