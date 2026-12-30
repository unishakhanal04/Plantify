"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import AuthShell from "../../../components/auth/AuthShell";
import FormField from "../../../components/auth/FormField";
import Button from "../../../components/common/Button";
import Icon from "../../../components/common/Icon";
import { useAuth } from "../../../contexts/AuthContext";
import { RegisterFormData, registerSchema } from "../../../schemas/auth.schema";
import { authService } from "../../../services/auth.service";

/** How long the success pop-up stays before the login page opens. */
const REDIRECT_DELAY = 2500;

export default function RegisterPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [registered, setRegistered] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "", careNotes: true },
  });

  useEffect(() => {
    if (user) router.replace(user.role === "admin" ? "/admin" : "/dashboard");
  }, [user, router]);

  useEffect(() => {
    if (!registered) return;
    const timer = window.setTimeout(() => router.push("/login"), REDIRECT_DELAY);
    return () => window.clearTimeout(timer);
  }, [registered, router]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await authService.register(data);
      setRegistered(true);
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  };

  return (
    <AuthShell
      title="Create your account"
      intro="Join Plantify to track your deliveries and build your indoor plant collection."
      image={{ src: "/images/potting-hands.jpg", alt: "Woman potting a young houseplant" }}
      story="Save your favorite plants, get tailored light and watering tips, and enjoy faster checkout on every order."
      note="Free Care Guide Included"
    >
      <form noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
        <FormField id="fullName" label="Full name" autoComplete="off" placeholder="Enter your full name" error={errors.fullName?.message} {...register("fullName")} />
        <FormField id="email" label="Email address" type="email" autoComplete="off" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <FormField id="password" label="Password" type="password" autoComplete="new-password" placeholder="Create a password" hint="Use at least 8 characters." error={errors.password?.message} {...register("password")} />
        <FormField id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat your password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        <label className="mb-5 flex items-start gap-2.5 text-sm text-muted">
          <input type="checkbox" className="mt-1 size-4 accent-solid" {...register("careNotes")} />
          Send me seasonal plant care notes and new arrivals.
        </label>
        {errors.root && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <div className="relative">
          <div role="status">
            {registered && (
              <div className="absolute inset-x-0 bottom-full z-10 mb-3 flex items-start gap-3 rounded-sm border border-forest bg-surface p-4 shadow-lg after:absolute after:left-1/2 after:top-full after:size-3 after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-45 after:border-b after:border-r after:border-forest after:bg-surface">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-solid text-white">
                  <Icon name="check" className="size-4" />
                </span>
                <div>
                  <p className="font-semibold text-forest">You have successfully registered!</p>
                  <p className="text-sm text-muted">Taking you to the login page…</p>
                </div>
              </div>
            )}
          </div>
          <Button type="submit" disabled={isSubmitting || registered} className="w-full">
            {isSubmitting ? "Creating your account…" : "Create Account"}
          </Button>
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-forest underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
