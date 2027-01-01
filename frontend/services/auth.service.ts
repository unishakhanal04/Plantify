import { LoginFormData, RegisterFormData } from "../schemas/auth.schema";
import { PasswordFormData, ProfileFormData } from "../schemas/settings.schema";
import { AuthSession, AuthUser } from "../types/auth.types";
import { apiFetch } from "./api-client";

export const authService = {
  register({ fullName, email, password, careNotes }: RegisterFormData) {
    return apiFetch<AuthSession>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({ fullName, email, password, careNotes }),
    });
  },

  login({ email, password }: LoginFormData) {
    return apiFetch<AuthSession>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  forgotPassword(email: string) {
    return apiFetch<null>("/api/v1/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
  },

  resetPassword(token: string, newPassword: string) {
    return apiFetch<null>("/api/v1/auth/reset-password", { method: "POST", body: JSON.stringify({ token, newPassword }) });
  },

  updateProfile(token: string, profile: ProfileFormData) {
    return apiFetch<AuthUser>("/api/v1/auth/profile", { method: "PATCH", token, body: JSON.stringify(profile) });
  },

  changePassword(token: string, { currentPassword, newPassword }: PasswordFormData) {
    return apiFetch<null>("/api/v1/auth/password", { method: "PATCH", token, body: JSON.stringify({ currentPassword, newPassword }) });
  },

  whoami(token: string) {
    return apiFetch<AuthUser>("/api/v1/auth/whoami", { token });
  },
};
