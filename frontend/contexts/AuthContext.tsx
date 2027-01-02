"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { createLocalStore } from "../lib/local-store";
import { ApiError } from "../services/api-client";
import { authService } from "../services/auth.service";
import { AuthSession, AuthUser } from "../types/auth.types";
import { clearCart } from "./CartContext";
import { clearWishlist } from "./WishlistContext";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  /** False until the saved session has been read in the browser. */
  ready: boolean;
  login: (session: AuthSession, options?: { remember?: boolean }) => void;
  /** Shows saved profile changes everywhere at once. */
  updateUser: (user: AuthUser) => void;
  /** Also empties the cart and saved plants, so the next person on this device does not see them. */
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isSession = (value: unknown): value is AuthSession | null => {
  if (value === null) return true;
  const session = value as Partial<AuthSession>;
  return typeof session?.token === "string" && typeof session.user?.fullName === "string";
};

const sessionStore = createLocalStore<AuthSession | null>("plantify-session", null, isSession);

// Cart and wishlist are browser-local rather than account records. Clear them when
// a session ends so a second person using the same device cannot see private data.
const clearPrivateBrowserData = () => {
  clearCart();
  clearWishlist();
};

const noSubscription = () => () => {};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const session = useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getSnapshot,
    sessionStore.getServerSnapshot
  );
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const token = session?.token;

  // Refresh the saved profile, and sign out if the server no longer accepts the token.
  useEffect(() => {
    if (!token) return;
    const isCurrent = () => sessionStore.getSnapshot()?.token === token;
    authService
      .whoami(token)
      .then((user) => {
        if (isCurrent()) sessionStore.update({ token, user });
      })
      .catch((error) => {
        if (isCurrent() && error instanceof ApiError && error.status === 401) {
          sessionStore.set(null);
          clearPrivateBrowserData();
        }
      });
  }, [token]);

  const value = useMemo<AuthContextType>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: session !== null,
      ready,
      login: (next, { remember = true } = {}) => sessionStore.set(next, { temporary: !remember }),
      updateUser: (user) => {
        const current = sessionStore.getSnapshot();
        if (current) sessionStore.update({ ...current, user });
      },
      logout: () => {
        sessionStore.set(null);
        clearPrivateBrowserData();
      },
    }),
    [session, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
