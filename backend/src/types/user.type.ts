export type UserRole = "user" | "admin";
export const PLANT_INTERESTS = ["indoor", "outdoor", "flowering", "succulents"] as const;
export type PlantInterest = (typeof PLANT_INTERESTS)[number];
export const LIGHT_PREFERENCES = ["low", "indirect", "bright", "full sun"] as const;
export type LightPreference = (typeof LIGHT_PREFERENCES)[number];

export interface IUser {
  fullName: string;
  email: string;
  password: string;
  dateOfBirth?: Date;
  careNotes: boolean;
  /** Optional catalogue categories the customer is interested in. */
  plantInterests: PlantInterest[];
  /** Optional light condition used by future product personalisation. */
  preferredLight?: LightPreference;
  /** Restricts future product suggestions to products marked pet safe. */
  petFriendlyOnly: boolean;
  careReminders: boolean;
  orderNotifications: boolean;
  role: UserRole;
  /** Goes up when the password is reset, which ends every earlier sign-in. */
  tokenVersion: number;
  /** SHA-256 of the emailed token. The token itself is never stored. */
  resetTokenHash?: string;
  resetTokenExpiresAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RegisterDTO {
  fullName: string;
  email: string;
  password: string;
  dateOfBirth?: string;
  careNotes: boolean;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface UpdateProfileDTO {
  fullName: string;
  email: string;
  careNotes: boolean;
  currentPassword: string;
  plantInterests: PlantInterest[];
  preferredLight?: LightPreference;
  petFriendlyOnly: boolean;
  careReminders: boolean;
  orderNotifications: boolean;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPasswordDTO {
  token: string;
  newPassword: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  /** Missing on tokens made before password reset existed, which count as version 0. */
  version?: number;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  careNotes: boolean;
  plantInterests: PlantInterest[];
  preferredLight?: LightPreference;
  petFriendlyOnly: boolean;
  careReminders: boolean;
  orderNotifications: boolean;
  role: UserRole;
  createdAt?: Date;
}
