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

const toForm = ({ fullName, email, careNotes, plantInterests, preferredLight, petFriendlyOnly, careReminders, orderNotifications }: AuthUser): ProfileFormData => ({
  fullName,
  email,
  careNotes,
  currentPassword: "",
  plantInterests: plantInterests ?? [],
  preferredLight: preferredLight ?? "",
  petFriendlyOnly: petFriendlyOnly ?? false,
  careReminders: careReminders ?? false,
  orderNotifications: orderNotifications ?? true,
});

const interests = [
  ["indoor", "Indoor plants"],
  ["outdoor", "Outdoor plants"],
  ["flowering", "Flowering plants"],
  ["succulents", "Succulents"],
] as const;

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
        <fieldset className="mt-7 border-t border-line pt-5">
          <legend className="font-display text-2xl text-forest">Plant interests</legend>
          <p className="mt-1 text-sm text-muted">Choose the kinds of plants you would like Plantify to make more relevant in future shopping experiences.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {interests.map(([value, label]) => <label key={value} className="flex items-center gap-2.5 rounded-md border border-line px-3 py-2.5 text-sm text-muted"><input type="checkbox" value={value} className="size-4 accent-solid" {...register("plantInterests")} />{label}</label>)}
          </div>
          {errors.plantInterests?.message && <p className="mt-1.5 text-sm text-danger">{errors.plantInterests.message}</p>}
        </fieldset>
        <fieldset className="mt-7 border-t border-line pt-5">
          <legend className="font-display text-2xl text-forest">Shopping preferences</legend>
          <p className="mt-1 text-sm text-muted">These optional preferences are saved for future personalised plant discovery. They do not change your care schedules.</p>
          <label htmlFor="preferredLight" className="mb-1.5 mt-4 block text-sm font-semibold text-forest">Preferred light conditions</label>
          <select id="preferredLight" className="field" {...register("preferredLight")}>
            <option value="">No preference</option><option value="low">Low light</option><option value="indirect">Indirect light</option><option value="bright">Bright light</option><option value="full sun">Full sun</option>
          </select>
          <label className="mt-4 flex items-start gap-2.5 text-sm text-muted"><input type="checkbox" className="mt-1 size-4 accent-solid" {...register("petFriendlyOnly")} />Show pet-friendly plants when personalised shopping is available.</label>
        </fieldset>
        <fieldset className="mt-7 border-t border-line pt-5">
          <legend className="font-display text-2xl text-forest">Communication preferences</legend>
          <p className="mt-1 text-sm text-muted">Optional care notes and new-arrival updates. Account and order messages are always separate.</p>
          <label className="mt-4 flex items-start gap-2.5 text-sm text-muted"><input type="checkbox" className="mt-1 size-4 accent-solid" {...register("careNotes")} />I would like seasonal plant-care notes and new-arrival updates.</label>
          <label className="mt-4 flex items-start gap-2.5 text-sm text-muted"><input type="checkbox" className="mt-1 size-4 accent-solid" {...register("careReminders")} />Show in-app reminders when my configured plant care is due.</label>
          <label className="mt-4 flex items-start gap-2.5 text-sm text-muted"><input type="checkbox" className="mt-1 size-4 accent-solid" {...register("orderNotifications")} />Show in-app updates about my order status.</label>
        </fieldset>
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
