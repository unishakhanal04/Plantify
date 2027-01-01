"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import AuthShell from "../../../components/auth/AuthShell";
import FormField from "../../../components/auth/FormField";
import Button, { buttonClass } from "../../../components/common/Button";
import { useAuth } from "../../../contexts/AuthContext";
import { ResetPasswordFormData, resetPasswordSchema } from "../../../schemas/auth.schema";
import { ApiError } from "../../../services/api-client";
import { authService } from "../../../services/auth.service";

const onHashChange = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export default function ResetPasswordPage() {
  const { user, logout } = useAuth();
  // The token follows the # in the emailed link. Null until the page runs in the browser.
  const token = useSyncExternalStore(onHashChange, () => window.location.hash.slice(1), () => null);
  const [rejectedToken, setRejectedToken] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { newPassword: "", confirmPassword: "" } });

  const badLink = !done && token !== null && (token === "" || token === rejectedToken);

  const onSubmit = async ({ newPassword }: ResetPasswordFormData) => {
    if (!token) return;
    try {
      await authService.resetPassword(token, newPassword);
      // The server has ended every earlier sign-in, so end the one on this device too.
      if (user) logout();
      setDone(true);
    } catch (error) {
      const fields = error instanceof ApiError ? error.errors : undefined;
      if (fields?.token) setRejectedToken(token);
      else if (fields?.newPassword) setError("newPassword", { message: fields.newPassword });
      else setError("root", { message: (error as Error).message });
    }
  };

  const intro = done
    ? "Your password is reset. For your safety, you have been signed out on every device."
    : badLink
      ? "This link has expired, was already used or is incomplete. Please ask for a new one."
      : "Choose a new password for your Plantify account.";

  return (
    <AuthShell
      title={done ? "You are all set" : badLink ? "This link does not work" : "Choose a new password"}
      intro={intro}
      image={{ src: "/images/reading-corner.jpg", alt: "Sunlit room with a white armchair among plants" }}
      story="Your plants, orders and care reminders will be waiting when you are back."
      note="Link works once"
    >
      <p role="status" className="sr-only">
        {(done || badLink) && intro}
      </p>
      {done ? (
        <Link href="/login" className={buttonClass("solid", "w-full")}>
          Sign In
        </Link>
      ) : badLink ? (
        <Link href="/forgot-password" className={buttonClass("solid", "w-full")}>
          Get a New Link
        </Link>
      ) : (
        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <FormField id="newPassword" label="New password" type="password" autoComplete="new-password" placeholder="Create a password" hint="Use at least 8 characters." error={errors.newPassword?.message} {...register("newPassword")} />
          <FormField id="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" placeholder="Repeat your password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          {errors.root && (
            <p role="alert" className="mb-4 text-sm text-danger">
              {errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={isSubmitting || !token} className="w-full">
            {isSubmitting ? "Saving…" : "Save New Password"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
