import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { CONSTANTS } from "../config/constant";
import { HttpException } from "../exceptions/http-exception";
import { IUserDocument } from "../models/user.model";
import { UserRepository } from "../repositories/user.repository";
import { JwtPayload, LoginDTO, PublicUser, RegisterDTO } from "../types/user.type";
import { clearLoginAttempts, countLoginAttempt } from "../utils/login-limiter.util";
import { isDuplicateKeyError } from "../utils/mongo.util";

const toPublicUser = (user: IUserDocument): PublicUser => ({
  id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  careNotes: user.careNotes,
  role: user.role,
  createdAt: user.createdAt,
});

const createAuthResponse = (user: IUserDocument) => {
  const payload: JwtPayload = { userId: user._id.toString(), email: user.email, role: user.role };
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

export const getUserById = async (userId: string) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new HttpException(401, "This account no longer exists.");
  }
  return toPublicUser(user);
};
