import bcrypt from "bcryptjs";
import { CONSTANTS } from "../config/constant";
import { HttpException } from "../exceptions/http-exception";
import { UserRepository } from "../repositories/user.repository";
import { ResetPasswordDTO } from "../types/user.type";
import { clearLoginAttempts } from "../utils/login-limiter.util";
import { isMailConfigured, sendMail } from "../utils/mailer.util";
import { allowResetRequest, createResetToken, hashResetToken, RESET_LINK_ERROR, RESET_LINK_MINUTES } from "../utils/password-reset.util";

const resetEmail = (link: string) => ({
  subject: "Reset your Plantify password",
  text: `Hello,

We received a request to reset your Plantify password. Open this link to choose a new one:

${link}

The link works once and expires in ${RESET_LINK_MINUTES} minutes. If you did not ask for this, you can ignore this email and your password will stay the same.

Plantify`,
  html: `<div style="background:#f7f6ef;padding:32px 16px;font-family:Arial,sans-serif;color:#302b3d;line-height:1.6">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px">
    <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#31563c">Reset your password</h1>
    <p>We received a request to reset your Plantify password.</p>
    <p style="margin:24px 0"><a href="${link}" style="display:inline-block;background:#31563c;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:4px;font-weight:bold">Choose a new password</a></p>
    <p>The link works once and expires in ${RESET_LINK_MINUTES} minutes. If you did not ask for this, you can ignore this email and your password will stay the same.</p>
    <p style="font-size:13px;color:#6e7068;word-break:break-all">If the button does not work, copy this address into your browser:<br>${link}</p>
  </div>
</div>`,
});

const sendResetLink = async (email: string) => {
  const user = await UserRepository.findByEmail(email);
  if (!user) return;

  const token = createResetToken();
  await UserRepository.saveResetToken(user._id.toString(), hashResetToken(token), new Date(Date.now() + RESET_LINK_MINUTES * 60_000));
  // After the #, so browsers do not send the token to servers or to other sites.
  const link = `${CONSTANTS.FRONTEND_URL}/reset-password#${token}`;

  if (isMailConfigured) {
    await sendMail({ to: user.email, ...resetEmail(link) });
  } else {
    console.log(`\n[development] Email is not set up. Password reset link for ${user.email}:\n${link}\n`);
  }
};

/** Works in the background, so neither the answer nor its speed shows whether the account exists. */
export const requestPasswordReset = (email: string) => {
  if (!isMailConfigured && CONSTANTS.IS_PRODUCTION) {
    throw new HttpException(503, "Password reset is not available right now. Please try again later.");
  }
  if (!allowResetRequest(email)) return;
  sendResetLink(email).catch((error) => console.error("Could not send a password reset link:", (error as Error).message));
};

export const resetPasswordWithToken = async ({ token, newPassword }: ResetPasswordDTO) => {
  const hash = hashResetToken(token);
  const linkError = () => new HttpException(400, RESET_LINK_ERROR, { token: RESET_LINK_ERROR });
  if (!(await UserRepository.hasValidResetToken(hash))) throw linkError();

  const user = await UserRepository.resetPassword(hash, await bcrypt.hash(newPassword, CONSTANTS.BCRYPT_ROUNDS));
  if (!user) throw linkError();
  clearLoginAttempts(user.email);
};
