"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import AuthShell from "../../../components/auth/AuthShell";
import FormField from "../../../components/auth/FormField";
import Button from "../../../components/common/Button";
import { useAuth } from "../../../contexts/AuthContext";
import { useToast } from "../../../contexts/ToastContext";
import { takeLoginDestination } from "../../../lib/after-login";
import { LoginFormData, loginSchema } from "../../../schemas/auth.schema";
import { authService } from "../../../services/auth.service";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { user, login } = useAuth();
  const redirected = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "", remember: false } });

  // Runs after signing in, and also when someone already signed in opens this page.
  useEffect(() => {
    if (!user) {
      redirected.current = false;
      return;
    }
    // The profile is refreshed right after signing in, which must not redirect a second time.
    if (redirected.current) return;
    redirected.current = true;
    router.replace(takeLoginDestination(user.role === "admin"));
  }, [user, router]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      const session = await authService.login(data);
      login(session, { remember: data.remember });
      toast.success(`You have successfully logged in. Welcome, ${session.user.fullName.split(" ")[0]}!`);
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      intro="Sign in to view your orders, saved plants, and watering reminders."
      image={{ src: "/images/reading-corner.jpg", alt: "Sunlit room with a white armchair among plants" }}
      story="Your quiet corner for tracking plant deliveries, saving wishlist foliage, and reading tailored care notes."
      note="7-Day Healthy Arrival"
    >
      <form noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
        <FormField id="email" label="Email address" type="email" autoComplete="off" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <FormField
          id="password"
          label="Password"
          type="password"
          // Browsers ignore "off" on passwords and would fill in the last account used here.
          autoComplete="new-password"
          placeholder="Enter your password"
          action={
            <Link href="/info/forgot-password" className="text-xs font-medium text-forest hover:underline">
              Forgot password?
            </Link>
          }
          error={errors.password?.message}
          {...register("password")}
        />
        <label className="mb-5 flex items-center gap-2.5 text-sm text-muted">
          <input type="checkbox" className="size-4 accent-solid" {...register("remember")} />
          Keep me signed in on this device
        </label>
        {errors.root && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Signing in…" : "Sign In"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New to Plantify?{" "}
        <Link href="/register" className="font-semibold text-forest underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
