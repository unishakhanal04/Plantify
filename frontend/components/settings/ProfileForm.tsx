"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { ProfileFormData, profileSchema } from "../../schemas/settings.schema";
import { ApiError } from "../../services/api-client";
import { authService } from "../../services/auth.service";
import { AuthUser } from "../../types/auth.types";
import FormField from "../auth/FormField";
import Button from "../common/Button";

const toForm = ({ fullName, email, careNotes }: AuthUser): ProfileFormData => ({ fullName, email, careNotes, currentPassword: "" });

export default function ProfileForm({ user, token }: { user: AuthUser; token: string }) {
  const { updateUser } = useAuth();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormData>({ resolver: zodResolver(profileSchema), defaultValues: toForm(user) });

  const email = useWatch({ control, name: "email" });
  const emailChanged = email.trim().toLowerCase() !== user.email;

  const onSubmit = async (data: ProfileFormData) => {
    if (emailChanged && !data.currentPassword) {
      setError("currentPassword", { message: "Enter your current password to change your email." }, { shouldFocus: true });
      return;
    }
    try {
      const updated = await authService.updateProfile(token, data);
      updateUser(updated);
      reset(toForm(updated));
      toast.success("Your details are saved.");
    } catch (error) {
      const fields = error instanceof ApiError ? error.errors : undefined;
      if (fields?.email) setError("email", { message: fields.email });
      else if (fields?.currentPassword) setError("currentPassword", { message: fields.currentPassword });
      else setError("root", { message: (error as Error).message });
    }
  };

  return (
    <section aria-labelledby="profile-title" className="rounded-sm bg-surface p-6">
      <h2 id="profile-title" className="mb-5 font-display text-2xl text-forest">
        Your details
      </h2>
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormField id="fullName" label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
        <FormField id="email" label="Email address" type="email" autoComplete="email" hint="You sign in with this address." error={errors.email?.message} {...register("email")} />
        {emailChanged && (
          <FormField id="profilePassword" label="Current password" type="password" autoComplete="current-password" hint="Needed to change your email." error={errors.currentPassword?.message} {...register("currentPassword")} />
        )}
        <label className="mb-5 flex items-start gap-2.5 text-sm text-muted">
          <input type="checkbox" className="mt-1 size-4 accent-solid" {...register("careNotes")} />
          I am interested in seasonal plant care notes and new arrivals.
        </label>
        {errors.root && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </section>
  );
}
