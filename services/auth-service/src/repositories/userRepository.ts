import { RowDataPacket, ResultSetHeader } from "mysql2";
import { pool } from "../database/index.js";
import { UserRole, AccountStatus } from "@sonora/contracts";

export interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  username: string;
  display_name: string;
  password_hash: string | null;
  role: UserRole;
  status: AccountStatus;
  created_at: Date;
  updated_at: Date;
}

export interface VerificationTokenRow extends RowDataPacket {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  is_used: boolean;
  created_at: Date;
}

export interface SessionRow extends RowDataPacket {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  user_agent: string | null;
  ip_address: string | null;
  expires_at: Date;
  is_revoked: boolean;
  created_at: Date;
  last_active_at: Date;
}

export interface OAuthRow extends RowDataPacket {
  id: string;
  user_id: string;
  provider: string;
  provider_user_id: string;
  email: string;
  created_at: Date;
}

export class UserRepository {
  async findByEmail(email: string): Promise<UserRow | null> {
    const [rows] = await pool.execute<UserRow[]>(
      "SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1",
      [email]
    );
    return rows[0] || null;
  }

  async findByUsername(username: string): Promise<UserRow | null> {
    const [rows] = await pool.execute<UserRow[]>(
      "SELECT * FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
      [username]
    );
    return rows[0] || null;
  }

  async findById(id: string): Promise<UserRow | null> {
    const [rows] = await pool.execute<UserRow[]>(
      "SELECT * FROM users WHERE id = ? LIMIT 1",
      [id]
    );
    return rows[0] || null;
  }

  async createUser(user: {
    id: string;
    email: string;
    username: string;
    displayName: string;
    passwordHash: string | null;
    role: UserRole;
    status: AccountStatus;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO users (id, email, username, display_name, password_hash, role, status)
       VALUES (?, LOWER(?), LOWER(?), ?, ?, ?, ?)`,
      [
        user.id,
        user.email,
        user.username,
        user.displayName,
        user.passwordHash,
        user.role,
        user.status,
      ]
    );
  }

  async updateStatus(id: string, status: AccountStatus): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE users SET status = ? WHERE id = ?",
      [status, id]
    );
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE users SET password_hash = ? WHERE id = ?",
      [passwordHash, id]
    );
  }

  // Token Methods
  async createVerificationToken(token: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [token.id, token.userId, token.tokenHash, token.expiresAt]
    );
  }

  async findVerificationToken(tokenHash: string): Promise<VerificationTokenRow | null> {
    const [rows] = await pool.execute<VerificationTokenRow[]>(
      "SELECT * FROM email_verification_tokens WHERE token_hash = ? AND is_used = FALSE LIMIT 1",
      [tokenHash]
    );
    return rows[0] || null;
  }

  async markVerificationTokenUsed(id: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE email_verification_tokens SET is_used = TRUE WHERE id = ?",
      [id]
    );
  }

  async createPasswordResetToken(token: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [token.id, token.userId, token.tokenHash, token.expiresAt]
    );
  }

  async findPasswordResetToken(tokenHash: string): Promise<VerificationTokenRow | null> {
    const [rows] = await pool.execute<VerificationTokenRow[]>(
      "SELECT * FROM password_reset_tokens WHERE token_hash = ? AND is_used = FALSE LIMIT 1",
      [tokenHash]
    );
    return rows[0] || null;
  }

  async markPasswordResetTokenUsed(id: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE password_reset_tokens SET is_used = TRUE WHERE id = ?",
      [id]
    );
  }

  // Session & Refresh Token Methods
  async createSession(session: {
    id: string;
    userId: string;
    refreshTokenHash: string;
    userAgent: string | null;
    ipAddress: string | null;
    expiresAt: Date;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO user_sessions (id, user_id, refresh_token_hash, user_agent, ip_address, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        session.userId,
        session.refreshTokenHash,
        session.userAgent,
        session.ipAddress,
        session.expiresAt,
      ]
    );
  }

  async findSessionByHash(tokenHash: string): Promise<SessionRow | null> {
    const [rows] = await pool.execute<SessionRow[]>(
      "SELECT * FROM user_sessions WHERE refresh_token_hash = ? LIMIT 1",
      [tokenHash]
    );
    return rows[0] || null;
  }

  async rotateSessionToken(sessionId: string, newHash: string, newExpiresAt: Date): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE user_sessions SET refresh_token_hash = ?, expires_at = ?, last_active_at = CURRENT_TIMESTAMP WHERE id = ?",
      [newHash, newExpiresAt, sessionId]
    );
  }

  async revokeSession(sessionId: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE user_sessions SET is_revoked = TRUE WHERE id = ?",
      [sessionId]
    );
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE user_sessions SET is_revoked = TRUE WHERE user_id = ?",
      [userId]
    );
  }

  // OAuth Methods
  async findOAuthAccount(provider: string, providerUserId: string): Promise<OAuthRow | null> {
    const [rows] = await pool.execute<OAuthRow[]>(
      "SELECT * FROM oauth_accounts WHERE provider = ? AND provider_user_id = ? LIMIT 1",
      [provider, providerUserId]
    );
    return rows[0] || null;
  }

  async createOAuthAccount(account: {
    id: string;
    userId: string;
    provider: string;
    providerUserId: string;
    email: string;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO oauth_accounts (id, user_id, provider, provider_user_id, email)
       VALUES (?, ?, ?, ?, ?)`,
      [
        account.id,
        account.userId,
        account.provider,
        account.providerUserId,
        account.email,
      ]
    );
  }
}

export const userRepository = new UserRepository();

