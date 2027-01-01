export type UserRole = "user" | "admin";

export interface IUser {
  fullName: string;
  email: string;
  password: string;
  dateOfBirth?: Date;
  careNotes: boolean;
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
  role: UserRole;
  createdAt?: Date;
}
