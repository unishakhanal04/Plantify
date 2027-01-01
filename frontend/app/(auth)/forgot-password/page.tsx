"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import AuthShell from "../../../components/auth/AuthShell";
import FormField from "../../../components/auth/FormField";
import Button from "../../../components/common/Button";
import { ForgotPasswordFormData, forgotPasswordSchema } from "../../../schemas/auth.schema";
import { authService } from "../../../services/auth.service";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  const onSubmit = async ({ email }: ForgotPasswordFormData) => {
    try {
      await authService.forgotPassword(email);
      setSentTo(email);
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      intro="Enter the email address of your account and we will send you a link to choose a new password."
      image={{ src: "/images/reading-corner.jpg", alt: "Sunlit room with a white armchair among plants" }}
      story="Your plants, orders and care reminders will be waiting when you are back."
      note="Link valid for 30 minutes"
    >
      <div role="status">
        {sentTo && (
          <div className="space-y-3">
            <p>
              If an account exists for <strong className="break-words font-semibold text-forest">{sentTo}</strong>, we have sent a link to reset the password.
            </p>
            <p className="text-sm text-muted">The link works once and expires in 30 minutes. If you cannot see the email, check your spam folder.</p>
            <Button variant="outline" onClick={() => setSentTo("")} className="w-full">
              Use another email
            </Button>
          </div>
        )}
      </div>
      {!sentTo && (
        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <FormField id="email" label="Email address" type="email" autoComplete="off" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
          {errors.root && (
            <p role="alert" className="mb-4 text-sm text-danger">
              {errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Sending…" : "Send Reset Link"}
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted">
        Remember your password?{" "}
        <Link href="/login" className="font-semibold text-forest underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
