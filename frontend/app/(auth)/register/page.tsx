"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import AuthShell from "../../../components/auth/AuthShell";
import FormField from "../../../components/auth/FormField";
import Button from "../../../components/common/Button";
import Dialog from "../../../components/common/Dialog";
import Icon from "../../../components/common/Icon";
import { useAuth } from "../../../contexts/AuthContext";
import { RegisterFormData, registerSchema } from "../../../schemas/auth.schema";
import { authService } from "../../../services/auth.service";

/** How long the success modal stays before the login page opens. */
const REDIRECT_DELAY = 4000;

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
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "", careNotes: false },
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

  const continueToSignIn = () => router.push("/login");

  return (
    <AuthShell
      title="Create your account"
      intro="Join Plantify to track your deliveries and build your plant collection."
      image={{ src: "/images/register-plant-care.jpg", alt: "Hands repotting leafy houseplants with gardening tools" }}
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
          I am interested in seasonal plant care notes and new arrivals.
        </label>
        {errors.root && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <div className="relative">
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
      <Dialog open={registered} onClose={continueToSignIn} title="Registration Successful!" variant="message" showHeader={false} className="plantify-success-dialog overflow-hidden">
        <div role="status" aria-live="polite" className="flex flex-col items-center px-6 py-9 text-center sm:px-10">
          <span className="mb-5 grid size-16 place-items-center rounded-full bg-solid text-white shadow-sm" aria-hidden="true">
            <Icon name="check" className="size-9" />
          </span>
          <h2 className="font-display text-3xl leading-tight text-forest">Registration Successful!</h2>
          <p className="mt-3 max-w-sm text-muted">Welcome to Plantify! Your account has been created successfully.</p>
          <Button autoFocus type="button" onClick={continueToSignIn} className="mt-7 w-full max-w-xs">
            Continue to Sign In
          </Button>
          <p className="mt-4 text-xs text-muted">Redirecting you to the login page...</p>
        </div>
      </Dialog>
    </AuthShell>
  );
}
