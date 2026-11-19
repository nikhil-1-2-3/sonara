import crypto from "crypto";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { 
  UserRole, 
  AccountStatus, 
  RegisterRequest, 
  LoginRequest, 
  AuthTokens, 
  AuthUser,
  UserRegisteredEventData,
  UserEmailVerifiedEventData,
  UserPasswordResetEventData
} from "@sonora/contracts";
import { config } from "../config/index.js";
import { userRepository, UserRow } from "../repositories/userRepository.js";
import { publishEvent } from "../events/publisher.js";

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export class AuthService {
  // Generate Access Token (short-lived)
  generateAccessToken(user: { id: string; role: UserRole; status: AccountStatus; username: string }): string {
    return jwt.sign(
      {
        userId: user.id,
        role: user.role,
        status: user.status,
        username: user.username,
      },
      config.JWT_ACCESS_SECRET,
      { expiresIn: config.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );
  }

  // Register with Email & Password
  async register(input: RegisterRequest): Promise<{ user: AuthUser; verificationToken: string }> {
    const existingEmail = await userRepository.findByEmail(input.email);
    if (existingEmail) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    const existingUsername = await userRepository.findByUsername(input.username);
    if (existingUsername) {
      throw new Error("USERNAME_ALREADY_EXISTS");
    }

    // Argon2id Hashing
    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16, // 64 MB
      timeCost: 3,
      parallelism: 1,
    });

    const userId = uuidv4();
    const newUser = {
      id: userId,
      email: input.email.toLowerCase().trim(),
      username: input.username.toLowerCase().trim(),
      displayName: input.displayName.trim(),
      passwordHash,
      role: UserRole.LISTENER,
      status: AccountStatus.PENDING_VERIFICATION,
    };

    await userRepository.createUser(newUser);

    // Create single-use verification token (raw token returned to user/mail, hash stored)
    const rawVerificationToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawVerificationToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await userRepository.createVerificationToken({
      id: uuidv4(),
      userId,
      tokenHash,
      expiresAt,
    });

    // Publish event
    await publishEvent<UserRegisteredEventData>("user.registered", {
      userId,
      email: newUser.email,
      username: newUser.username,
      displayName: newUser.displayName,
      role: newUser.role,
      status: newUser.status,
    });

    console.log(`[Auth Service] Verification token for ${newUser.email}: ${rawVerificationToken}`);

    return {
      user: {
        id: userId,
        email: newUser.email,
        username: newUser.username,
        displayName: newUser.displayName,
        role: newUser.role,
        status: newUser.status,
      },
      verificationToken: rawVerificationToken,
    };
  }

  // Login with Email & Password
  async login(
    input: LoginRequest,
    meta: { userAgent?: string; ipAddress?: string }
  ): Promise<{ tokens: AuthTokens; refreshToken: string; user: AuthUser }> {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !user.password_hash) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const isValidPassword = await argon2.verify(user.password_hash, input.password);
    if (!isValidPassword) {
      throw new Error("INVALID_CREDENTIALS");
    }

    if (user.status === AccountStatus.SUSPENDED || user.status === AccountStatus.DEACTIVATED) {
      throw new Error("ACCOUNT_INACTIVE");
    }

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const rawRefreshToken = crypto.randomBytes(40).toString("hex");
    const refreshTokenHash = hashToken(rawRefreshToken);
    const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await userRepository.createSession({
      id: uuidv4(),
      userId: user.id,
      refreshTokenHash,
      userAgent: meta.userAgent || null,
      ipAddress: meta.ipAddress || null,
      expiresAt: refreshExpiresAt,
    });

    return {
      tokens: {
        accessToken,
        expiresIn: 900, // 15 mins
        tokenType: "Bearer",
      },
      refreshToken: rawRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        status: user.status,
      },
    };
  }

  // Refresh Token with Rotation & Reuse Detection
  async refresh(
    rawRefreshToken: string,
    meta: { userAgent?: string; ipAddress?: string }
  ): Promise<{ tokens: AuthTokens; newRefreshToken: string; user: AuthUser }> {
    const tokenHash = hashToken(rawRefreshToken);
    const session = await userRepository.findSessionByHash(tokenHash);

    if (!session) {
      throw new Error("INVALID_REFRESH_TOKEN");
    }

    // Reuse Detection: If token was already revoked, someone may have compromised the refresh token
    if (session.is_revoked) {
      console.warn(`[Security Alert] Revoked refresh token reuse detected for user ${session.user_id}! Revoking all sessions.`);
      await userRepository.revokeAllUserSessions(session.user_id);
      throw new Error("TOKEN_REUSE_DETECTED");
    }

    if (new Date() > new Date(session.expires_at)) {
      await userRepository.revokeSession(session.id);
      throw new Error("REFRESH_TOKEN_EXPIRED");
    }

    const user = await userRepository.findById(session.user_id);
    if (!user || user.status === AccountStatus.SUSPENDED) {
      throw new Error("ACCOUNT_INACTIVE");
    }

    // Rotate: Create a new refresh token and update the existing session
    const newRawRefreshToken = crypto.randomBytes(40).toString("hex");
    const newHash = hashToken(newRawRefreshToken);
    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await userRepository.rotateSessionToken(session.id, newHash, newExpiresAt);
    const accessToken = this.generateAccessToken(user);

    return {
      tokens: {
        accessToken,
        expiresIn: 900,
        tokenType: "Bearer",
      },
      newRefreshToken: newRawRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        status: user.status,
      },
    };
  }

  // Verify Email
  async verifyEmail(rawToken: string): Promise<void> {
    const tokenHash = hashToken(rawToken);
    const record = await userRepository.findVerificationToken(tokenHash);

    if (!record) {
      throw new Error("INVALID_TOKEN");
    }

    if (new Date() > new Date(record.expires_at)) {
      throw new Error("TOKEN_EXPIRED");
    }

    await userRepository.markVerificationTokenUsed(record.id);
    await userRepository.updateStatus(record.user_id, AccountStatus.ACTIVE);

    const user = await userRepository.findById(record.user_id);
    if (user) {
      await publishEvent<UserEmailVerifiedEventData>("user.email_verified", {
        userId: user.id,
        email: user.email,
        verifiedAt: new Date().toISOString(),
      });
    }
  }

  // Forgot Password Request
  async forgotPassword(email: string): Promise<string | null> {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // Return null or generic success to prevent email enumeration
      return null;
    }

    const rawResetToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawResetToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await userRepository.createPasswordResetToken({
      id: uuidv4(),
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    console.log(`[Auth Service] Password reset token for ${email}: ${rawResetToken}`);
    return rawResetToken;
  }

  // Reset Password
  async resetPassword(rawToken: string, newPassword: string): Promise<void> {
    const tokenHash = hashToken(rawToken);
    const record = await userRepository.findPasswordResetToken(tokenHash);

    if (!record) {
      throw new Error("INVALID_TOKEN");
    }

    if (new Date() > new Date(record.expires_at)) {
      throw new Error("TOKEN_EXPIRED");
    }

    const passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });

    await userRepository.updatePassword(record.user_id, passwordHash);
    await userRepository.markPasswordResetTokenUsed(record.id);

    // Revoke all existing sessions for security
    await userRepository.revokeAllUserSessions(record.user_id);

    await publishEvent<UserPasswordResetEventData>("user.password_reset", {
      userId: record.user_id,
      resetAt: new Date().toISOString(),
    });
  }

  // Logout
  async logout(rawRefreshToken?: string): Promise<void> {
    if (rawRefreshToken) {
      const tokenHash = hashToken(rawRefreshToken);
      const session = await userRepository.findSessionByHash(tokenHash);
      if (session) {
        await userRepository.revokeSession(session.id);
      }
    }
  }

  // Google OAuth Profile Login / Registration via stable `sub`
  async googleOAuthLogin(
    googleProfile: { sub: string; email: string; name: string; picture?: string },
    meta: { userAgent?: string; ipAddress?: string }
  ): Promise<{ tokens: AuthTokens; refreshToken: string; user: AuthUser }> {
    const existingOAuth = await userRepository.findOAuthAccount("google", googleProfile.sub);

    let user: UserRow | null = null;

    if (existingOAuth) {
      user = await userRepository.findById(existingOAuth.user_id);
    } else {
      // Check if email already registered via standard registration
      const existingUser = await userRepository.findByEmail(googleProfile.email);
      if (existingUser) {
        // Explicit security rule: Do not silently merge accounts without explicit linking
        throw new Error("ACCOUNT_EXISTS_LINK_REQUIRED");
      }

      // Create new user for this Google account
      const userId = uuidv4();
      const baseUsername = googleProfile.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 30);
      const uniqueUsername = `${baseUsername}_${Math.floor(1000 + Math.random() * 9000)}`;

      await userRepository.createUser({
        id: userId,
        email: googleProfile.email.toLowerCase(),
        username: uniqueUsername.toLowerCase(),
        displayName: googleProfile.name || baseUsername,
        passwordHash: null,
        role: UserRole.LISTENER,
        status: AccountStatus.ACTIVE, // Google accounts come verified
      });

      await userRepository.createOAuthAccount({
        id: uuidv4(),
        userId,
        provider: "google",
        providerUserId: googleProfile.sub,
        email: googleProfile.email,
      });

      user = await userRepository.findById(userId);

      if (user) {
        await publishEvent<UserRegisteredEventData>("user.registered", {
          userId: user.id,
          email: user.email,
          username: user.username,
          displayName: user.display_name,
          role: user.role,
          status: user.status,
        });
      }
    }

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    const accessToken = this.generateAccessToken(user);
    const rawRefreshToken = crypto.randomBytes(40).toString("hex");
    const refreshTokenHash = hashToken(rawRefreshToken);
    const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await userRepository.createSession({
      id: uuidv4(),
      userId: user.id,
      refreshTokenHash,
      userAgent: meta.userAgent || null,
      ipAddress: meta.ipAddress || null,
      expiresAt: refreshExpiresAt,
    });

    return {
      tokens: {
        accessToken,
        expiresIn: 900,
        tokenType: "Bearer",
      },
      refreshToken: rawRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        status: user.status,
      },
    };
  }
}

export const authService = new AuthService();

