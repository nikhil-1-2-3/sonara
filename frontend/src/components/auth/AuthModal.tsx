import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, Lock, Mail, User, Sparkles } from "lucide-react";
import { useAuthStore } from "../../stores/authStore.js";
import { GoldButton } from "../common/GoldButton.js";

const loginSchema = z.object({
  email: z.string().email("Valid email address is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  displayName: z.string().min(2, "Name must be at least 2 characters"),
  username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_]+$/, "Alphanumeric only"),
  email: z.string().email("Valid email address is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, authModalMode, closeAuthModal, openAuthModal, login, register, mockGoogleLogin } = useAuthStore();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  if (!isAuthModalOpen) return null;

  const handleLoginSubmit = async (data: LoginFormData) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await login(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid email or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (data: RegisterFormData) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await register(data);
      setSuccessMsg("Account created! In development, account is ready to sign in.");
      setTimeout(() => {
        openAuthModal("login");
        setSuccessMsg(null);
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMockGoogle = async () => {
    setErrorMsg(null);
    try {
      await mockGoogleLogin("elena.rostova@example.com", "Elena Rostova");
    } catch (err: any) {
      setErrorMsg(err.message || "Google sign in failed.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-deep/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-charcoal border border-gold-antique/30 rounded-3xl p-8 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-1.5 rounded-full text-sonora-muted hover:text-gold-champagne transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-bronze to-obsidian border border-gold-antique/40 mx-auto mb-3 flex items-center justify-center shadow-gold">
            <Sparkles className="w-6 h-6 text-gold-champagne" />
          </div>
          <h2 className="font-editorial text-2xl font-bold text-gold-champagne">
            {authModalMode === "login" ? "Welcome to SONORA" : "Join the Universe"}
          </h2>
          <p className="text-xs text-sonora-muted mt-1">
            {authModalMode === "login"
              ? "Sign in to access your curated library & synced listening rooms."
              : "Discover music, connect with curators, and listen together."}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
            {successMsg}
          </div>
        )}

        {/* Forms */}
        {authModalMode === "login" ? (
          <form onSubmit={loginForm.handleSubmit(handleLoginSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sonora-muted" />
                <input
                  type="email"
                  {...loginForm.register("email")}
                  placeholder="curator@sonoramusic.app"
                  className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                />
              </div>
              {loginForm.formState.errors.email && (
                <p className="text-xs text-red-400 mt-1">{loginForm.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sonora-muted" />
                <input
                  type="password"
                  {...loginForm.register("password")}
                  placeholder="••••••••"
                  className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                />
              </div>
              {loginForm.formState.errors.password && (
                <p className="text-xs text-red-400 mt-1">{loginForm.formState.errors.password.message}</p>
              )}
            </div>

            <GoldButton type="submit" disabled={isSubmitting} className="w-full mt-2">
              {isSubmitting ? "Signing In..." : "Sign In"}
            </GoldButton>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(handleRegisterSubmit)} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1">Display Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sonora-muted" />
                <input
                  type="text"
                  {...registerForm.register("displayName")}
                  placeholder="Elena Rostova"
                  className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl pl-10 pr-4 py-2 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                />
              </div>
              {registerForm.formState.errors.displayName && (
                <p className="text-[11px] text-red-400 mt-0.5">{registerForm.formState.errors.displayName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1">Username</label>
              <input
                type="text"
                {...registerForm.register("username")}
                placeholder="elena_sound"
                className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl px-4 py-2 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
              />
              {registerForm.formState.errors.username && (
                <p className="text-[11px] text-red-400 mt-0.5">{registerForm.formState.errors.username.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1">Email</label>
              <input
                type="email"
                {...registerForm.register("email")}
                placeholder="elena@example.com"
                className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl px-4 py-2 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
              />
              {registerForm.formState.errors.email && (
                <p className="text-[11px] text-red-400 mt-0.5">{registerForm.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1">Password</label>
              <input
                type="password"
                {...registerForm.register("password")}
                placeholder="At least 8 characters"
                className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl px-4 py-2 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
              />
              {registerForm.formState.errors.password && (
                <p className="text-[11px] text-red-400 mt-0.5">{registerForm.formState.errors.password.message}</p>
              )}
            </div>

            <GoldButton type="submit" disabled={isSubmitting} className="w-full mt-2">
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </GoldButton>
          </form>
        )}

        {/* Divider */}
        <div className="relative my-5 flex items-center justify-center">
          <div className="w-full h-px bg-white/10" />
          <span className="absolute bg-charcoal px-3 text-[11px] text-sonora-muted uppercase tracking-wider">
            Or continue with
          </span>
        </div>

        {/* Google OAuth Button */}
        <button
          onClick={handleMockGoogle}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-obsidian hover:bg-white/5 border border-white/10 hover:border-gold-antique/30 rounded-full text-xs font-medium text-gold-warm transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.4l3.7 2.9C6.5 7.4 9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
            />
            <path
              fill="#FBBC05"
              d="M5.6 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.9 6.4C.7 8.8 0 10.4 0 12s.7 3.2 1.9 5.6l3.7-2.9z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.3L1.9 16c1.8 3.8 5.6 7 10.1 7z"
            />
          </svg>
          Google Account
        </button>

        {/* Footer Toggle */}
        <div className="mt-5 text-center text-xs text-sonora-muted">
          {authModalMode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => {
                  setErrorMsg(null);
                  openAuthModal("register");
                }}
                className="text-gold-champagne font-medium hover:underline"
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => {
                  setErrorMsg(null);
                  openAuthModal("login");
                }}
                className="text-gold-champagne font-medium hover:underline"
              >
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

