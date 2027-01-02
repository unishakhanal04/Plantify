export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  careNotes: boolean;
  plantInterests: ("indoor" | "outdoor" | "flowering" | "succulents")[];
  preferredLight?: "low" | "indirect" | "bright" | "full sun";
  petFriendlyOnly: boolean;
  careReminders: boolean;
  orderNotifications: boolean;
  role: "user" | "admin";
  /** Missing in sessions saved before the account section existed, until the server is asked. */
  createdAt?: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}
