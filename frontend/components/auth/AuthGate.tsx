"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { rememberDestination } from "../../lib/after-login";
import { AuthUser } from "../../types/auth.types";

interface AuthGateProps {
  children: (user: AuthUser, token: string) => React.ReactNode;
}

/** Shows its content to signed-in customers. Everyone else signs in first and then comes back to this page. */
export default function AuthGate({ children }: AuthGateProps) {
  const { user, token, ready } = useAuth();
  const router = useRouter();
  const signedOut = ready && !user;
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (user) wasSignedIn.current = true;
    if (!signedOut) return;
    // After signing out here, the next person to sign in should not land on this page.
    if (!wasSignedIn.current) rememberDestination(window.location.pathname + window.location.search);
    router.replace("/login");
  }, [signedOut, user, router]);

  if (!user || !token) {
    return (
      <p role="status" className="grid min-h-screen place-items-center text-muted">
        One moment…
      </p>
    );
  }
  return children(user, token);
}
