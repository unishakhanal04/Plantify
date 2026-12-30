"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useToast } from "../../contexts/ToastContext";
import { PasswordFormData, passwordSchema } from "../../schemas/settings.schema";
import { ApiError } from "../../services/api-client";
import { authService } from "../../services/auth.service";
import FormField from "../auth/FormField";
import Button from "../common/Button";

export default function PasswordForm({ token }: { token: string }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (data: PasswordFormData) => {
    try {
      await authService.changePassword(token, data);
      reset();
      toast.success("Your password is changed.");
    } catch (error) {
      const fields = error instanceof ApiError ? error.errors : undefined;
      if (fields?.currentPassword) setError("currentPassword", { message: fields.currentPassword });
      else if (fields?.newPassword) setError("newPassword", { message: fields.newPassword });
      else setError("root", { message: (error as Error).message });
    }
  };

  return (
    <section aria-labelledby="password-title" className="rounded-sm bg-surface p-6">
      <h2 id="password-title" className="mb-5 font-display text-2xl text-forest">
        Change password
      </h2>
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormField id="currentPassword" label="Current password" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...register("currentPassword")} />
        <FormField id="newPassword" label="New password" type="password" autoComplete="new-password" hint="Use at least 8 characters." error={errors.newPassword?.message} {...register("newPassword")} />
        <FormField id="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        {errors.root && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Change password"}
        </Button>
      </form>
    </section>
  );
}
