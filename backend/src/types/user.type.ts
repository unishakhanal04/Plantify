export type UserRole = "user" | "admin";

export interface IUser {
  fullName: string;
  email: string;
  password: string;
  dateOfBirth?: Date;
  careNotes: boolean;
  role: UserRole;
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

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  careNotes: boolean;
  role: UserRole;
  createdAt?: Date;
}
