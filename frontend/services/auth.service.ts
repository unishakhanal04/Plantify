import { LoginFormData, RegisterFormData } from "../schemas/auth.schema";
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

  whoami(token: string) {
    return apiFetch<AuthUser>("/api/v1/auth/whoami", { token });
  },
};
