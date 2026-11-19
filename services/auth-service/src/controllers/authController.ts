import { Request, Response } from "express";
import { z } from "zod";
import { authService } from "../services/authService.js";
import { userRepository } from "../repositories/userRepository.js";
import { config } from "../config/index.js";

const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  displayName: z.string().min(1).max(50),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const verifyEmailSchema = z.object({
  token: z.string().min(32),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(32),
  newPassword: z.string().min(8).max(100),
});

export class AuthController {
  private setRefreshCookie(res: Response, token: string) {
    res.cookie("sonora_refresh_token", token, {
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: "/api/v1/auth",
    });
  }

  async register(req: Request, res: Response): Promise<void> {
    try {
      const validated = registerSchema.parse(req.body);
      const result = await authService.register(validated);

      res.status(201).json({
        success: true,
        data: {
          user: result.user,
          message: "Registration successful. Please check your email to verify your account.",
          // In development, return the verification token to facilitate automated tests
          verificationToken: config.NODE_ENV === "development" ? result.verificationToken : undefined,
        },
      });
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "EMAIL_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          error: { code: "EMAIL_ALREADY_EXISTS", message: "This email address is already registered." },
        });
        return;
      }
      if (error.message === "USERNAME_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          error: { code: "USERNAME_ALREADY_EXISTS", message: "This username is already taken." },
        });
        return;
      }
      if (err instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid input fields.", details: err.errors },
        });
        return;
      }
      console.error("[Auth Register Error]", err);
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to complete registration." },
      });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const validated = loginSchema.parse(req.body);
      const meta = {
        userAgent: req.headers["user-agent"] as string,
        ipAddress: req.ip,
      };

      const result = await authService.login(validated, meta);
      this.setRefreshCookie(res, result.refreshToken);

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          tokens: result.tokens,
        },
      });
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "INVALID_CREDENTIALS") {
        res.status(401).json({
          success: false,
          error: { code: "INVALID_CREDENTIALS", message: "Incorrect email or password." },
        });
        return;
      }
      if (error.message === "ACCOUNT_INACTIVE") {
        res.status(403).json({
          success: false,
          error: { code: "ACCOUNT_INACTIVE", message: "Account is suspended or deactivated." },
        });
        return;
      }
      if (err instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid email or password format." },
        });
        return;
      }
      console.error("[Auth Login Error]", err);
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Login processing failed." },
      });
    }
  }

  async refresh(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies?.sonora_refresh_token || req.body?.refreshToken;
      if (!refreshToken) {
        res.status(401).json({
          success: false,
          error: { code: "MISSING_REFRESH_TOKEN", message: "No refresh token provided." },
        });
        return;
      }

      const meta = {
        userAgent: req.headers["user-agent"] as string,
        ipAddress: req.ip,
      };

      const result = await authService.refresh(refreshToken, meta);
      this.setRefreshCookie(res, result.newRefreshToken);

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          tokens: result.tokens,
        },
      });
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "TOKEN_REUSE_DETECTED") {
        res.clearCookie("sonora_refresh_token", { path: "/api/v1/auth" });
        res.status(401).json({
          success: false,
          error: { code: "TOKEN_REUSE_DETECTED", message: "Security alert: token reuse detected. All sessions revoked." },
        });
        return;
      }
      res.status(401).json({
        success: false,
        error: { code: "INVALID_SESSION", message: "Session expired or invalid. Please sign in again." },
      });
    }
  }

  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const validated = verifyEmailSchema.parse(req.body);
      await authService.verifyEmail(validated.token);

      res.status(200).json({
        success: true,
        data: { message: "Email successfully verified. You may now enjoy full access to SONORA." },
      });
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "INVALID_TOKEN" || error.message === "TOKEN_EXPIRED") {
        res.status(400).json({
          success: false,
          error: { code: "INVALID_TOKEN", message: "The verification link is invalid or has expired." },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to verify email." },
      });
    }
  }

  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const validated = forgotPasswordSchema.parse(req.body);
      const resetToken = await authService.forgotPassword(validated.email);

      res.status(200).json({
        success: true,
        data: {
          message: "If an account matches that email, a password reset link has been dispatched.",
          resetToken: config.NODE_ENV === "development" ? resetToken : undefined,
        },
      });
    } catch {
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to request password reset." },
      });
    }
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const validated = resetPasswordSchema.parse(req.body);
      await authService.resetPassword(validated.token, validated.newPassword);

      res.status(200).json({
        success: true,
        data: { message: "Password updated successfully. Please log in with your new credentials." },
      });
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "INVALID_TOKEN" || error.message === "TOKEN_EXPIRED") {
        res.status(400).json({
          success: false,
          error: { code: "INVALID_TOKEN", message: "Reset token is invalid or expired." },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to reset password." },
      });
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies?.sonora_refresh_token;
      await authService.logout(refreshToken);
      res.clearCookie("sonora_refresh_token", { path: "/api/v1/auth" });
      res.status(200).json({
        success: true,
        data: { message: "Logged out successfully." },
      });
    } catch {
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Logout failed." },
      });
    }
  }

  async getMe(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required." },
      });
      return;
    }

    const user = await userRepository.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "User account could not be found." },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        status: user.status,
      },
    });
  }

  // Google OAuth Initiation & Callback
  async googleOAuth(req: Request, res: Response): Promise<void> {
    if (!config.GOOGLE_CLIENT_ID) {
      // In development when credentials are not yet set, provide a mock login flow
      res.json({
        success: true,
        mode: "mock_development",
        message: "Google OAuth credentials not configured in environment. In development, use POST /api/v1/auth/google/mock-login.",
      });
      return;
    }

    const redirectUri = encodeURIComponent(config.GOOGLE_CALLBACK_URL);
    const scope = encodeURIComponent("openid email profile");
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${config.GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;

    res.redirect(googleAuthUrl);
  }

  async googleMockLogin(req: Request, res: Response): Promise<void> {
    try {
      const { email, name, sub } = req.body;
      if (!email || !sub) {
        res.status(400).json({
          success: false,
          error: { code: "INVALID_MOCK_DATA", message: "Mock OAuth requires email and sub." },
        });
        return;
      }

      const meta = {
        userAgent: req.headers["user-agent"] as string,
        ipAddress: req.ip,
      };

      const result = await authService.googleOAuthLogin({ sub, email, name: name || "Google User" }, meta);
      this.setRefreshCookie(res, result.refreshToken);

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          tokens: result.tokens,
        },
      });
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "ACCOUNT_EXISTS_LINK_REQUIRED") {
        res.status(409).json({
          success: false,
          error: {
            code: "ACCOUNT_EXISTS_LINK_REQUIRED",
            message: "An account with this email already exists with password authentication. Please log in and link accounts explicitly.",
          },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "OAUTH_FAILED", message: "Failed Google OAuth login." },
      });
    }
  }
}

export const authController = new AuthController();

