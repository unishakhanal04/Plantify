import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { CONSTANTS } from "../config/constant";
import { HttpException } from "../exceptions/http-exception";
import { IUserDocument } from "../models/user.model";
import { UserRepository } from "../repositories/user.repository";
import { ChangePasswordDTO, JwtPayload, LoginDTO, PublicUser, RegisterDTO, UpdateProfileDTO } from "../types/user.type";
import { clearLoginAttempts, countLoginAttempt } from "../utils/login-limiter.util";
import { isDuplicateKeyError } from "../utils/mongo.util";

const toPublicUser = (user: IUserDocument): PublicUser => ({
  id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  careNotes: user.careNotes,
  plantInterests: user.plantInterests ?? [],
  preferredLight: user.preferredLight,
  petFriendlyOnly: user.petFriendlyOnly ?? false,
  careReminders: user.careReminders ?? false,
  orderNotifications: user.orderNotifications ?? true,
  role: user.role,
  createdAt: user.createdAt,
});

const createAuthResponse = (user: IUserDocument) => {
  const payload: JwtPayload = { userId: user._id.toString(), email: user.email, role: user.role, version: user.tokenVersion };
  const token = jwt.sign(payload, CONSTANTS.JWT_SECRET, {
    expiresIn: CONSTANTS.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
  return { token, user: toPublicUser(user) };
};

export const registerUser = async (dto: RegisterDTO) => {
  const password = await bcrypt.hash(dto.password, CONSTANTS.BCRYPT_ROUNDS);
  try {
    return createAuthResponse(await UserRepository.create({ ...dto, password }));
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new HttpException(409, "An account already exists for this email.");
    }
    throw error;
  }
};

export const loginUser = async (dto: LoginDTO) => {
  countLoginAttempt(dto.email);
  const user = await UserRepository.findByEmail(dto.email);
  if (!user || !(await bcrypt.compare(dto.password, user.password))) {
    throw new HttpException(401, "Email or password is incorrect.");
  }
  clearLoginAttempts(dto.email);
  return createAuthResponse(user);
};

const findUser = async (userId: string) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new HttpException(401, "This account no longer exists.");
  }
  return user;
};

export const getUserById = async (userId: string) => toPublicUser(await findUser(userId));

/** Shares the sign-in limit, so an open session cannot be used to guess the password. */
const confirmPassword = async (user: IUserDocument, password: string) => {
  countLoginAttempt(user.email);
  if (!(await bcrypt.compare(password, user.password))) {
    const message = "Your current password is incorrect.";
    throw new HttpException(400, message, { currentPassword: message });
  }
  clearLoginAttempts(user.email);
};

export const changeProfile = async (userId: string, { fullName, email, careNotes, currentPassword, plantInterests, preferredLight, petFriendlyOnly, careReminders, orderNotifications }: UpdateProfileDTO) => {
  const user = await findUser(userId);
  // The email is used to sign in, so changing it needs the password.
  if (email !== user.email) await confirmPassword(user, currentPassword);

  // A reset link sent to the old address must stop working.
  if (email !== user.email) user.set({ resetTokenHash: undefined, resetTokenExpiresAt: undefined });
  user.set({ fullName, email, careNotes, plantInterests, preferredLight: preferredLight || undefined, petFriendlyOnly, careReminders, orderNotifications });
  try {
    return toPublicUser(await user.save());
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const message = "Another account already uses this email.";
      throw new HttpException(409, message, { email: message });
    }
    throw error;
  }
};

export const changePassword = async (userId: string, { currentPassword, newPassword }: ChangePasswordDTO) => {
  const user = await findUser(userId);
  await confirmPassword(user, currentPassword);
  user.password = await bcrypt.hash(newPassword, CONSTANTS.BCRYPT_ROUNDS);
  user.set({ resetTokenHash: undefined, resetTokenExpiresAt: undefined });
  await user.save();
};
