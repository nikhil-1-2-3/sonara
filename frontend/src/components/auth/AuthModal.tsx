import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, Lock, Mail, User, Sparkles, ArrowLeft, CheckCircle2 } from "lucide-react";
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

  // Dedicated Google OAuth selection dialog state
  const [isGoogleStep, setIsGoogleStep] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleName, setGoogleName] = useState("");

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
      await register(data);
      setSuccessMsg("Account created! You can now sign in.");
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

  const handleOpenGoogleFlow = () => {
    setErrorMsg(null);
    setIsGoogleStep(true);
  };

  const handleGoogleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const emailToUse = googleEmail.trim() || "nikhil.singh@gmail.com";
    const nameToUse = googleName.trim() || emailToUse.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, c => c.toUpperCase());

    setIsSubmitting(true);
    try {
      await mockGoogleLogin(emailToUse, nameToUse);
      setIsGoogleStep(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Google authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-deep/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-charcoal border border-gold-antique/30 rounded-3xl p-7 sm:p-8 shadow-2xl overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => {
            setIsGoogleStep(false);
            closeAuthModal();
          }}
          className="absolute top-5 right-5 p-1.5 rounded-full text-sonora-muted hover:text-gold-champagne transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ----------------- GOOGLE AUTHENTICATION CONSENT VIEW ----------------- */}
        {isGoogleStep ? (
          <div className="space-y-5">
            <button
              onClick={() => setIsGoogleStep(false)}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-gold-antique hover:text-gold-champagne transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to standard sign in</span>
            </button>

            {/* Google Identity Header */}
            <div className="text-center pt-2">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mx-auto mb-3 shadow-md">
                <svg className="w-6 h-6" viewBox="0 0 24 24">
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
              </div>

              <h2 className="text-xl font-bold text-white tracking-tight">
                Sign in with Google
              </h2>
              <p className="text-xs text-sonora-muted mt-1">
                Choose an account to continue to <span className="text-gold-champagne font-medium">SONORA Music</span>
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleGoogleConfirm} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">
                  Google Account Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sonora-muted" />
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    placeholder="e.g. Nikhil Singh"
                    className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">
                  Google Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sonora-muted" />
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="e.g. nikhil.singh@gmail.com"
                    className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                  />
                </div>
              </div>

              {/* Quick Select Preset Pills */}
              <div className="pt-1">
                <span className="text-[10px] font-mono text-sonora-muted uppercase tracking-wider block mb-2">
                  Or select profile:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGoogleName("Nikhil Singh");
                      setGoogleEmail("nikhil.singh@gmail.com");
                    }}
                    className="p-2 rounded-xl bg-obsidian hover:bg-bronze/40 border border-white/5 hover:border-gold-antique/40 text-left transition-all"
                  >
                    <p className="text-xs font-medium text-gold-warm truncate">Nikhil Singh</p>
                    <p className="text-[10px] text-sonora-muted truncate">nikhil.singh@gmail.com</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setGoogleName("Studio Curator");
                      setGoogleEmail("curator.studio@gmail.com");
                    }}
                    className="p-2 rounded-xl bg-obsidian hover:bg-bronze/40 border border-white/5 hover:border-gold-antique/40 text-left transition-all"
                  >
                    <p className="text-xs font-medium text-gold-warm truncate">Studio Curator</p>
                    <p className="text-[10px] text-sonora-muted truncate">curator.studio@gmail.com</p>
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-full bg-white text-gray-900 font-semibold text-sm flex items-center justify-center gap-2.5 hover:bg-gray-100 active:scale-98 transition-all shadow-lg cursor-pointer"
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
                  <span>{isSubmitting ? "Authenticating Google..." : `Continue as ${googleName || "Google Account"}`}</span>
                </button>
              </div>

              <p className="text-[10px] text-sonora-muted/70 text-center leading-relaxed">
                By continuing, Google shares your name, email address, and language preference with SONORA.
              </p>
            </form>
          </div>
        ) : (
          /* ----------------- STANDARD LOGIN / SIGN UP VIEW ----------------- */
          <>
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
                  ? "Sign in to access your curated library & personalized masterworks."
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
                  {isSubmitting ? "Authenticating..." : "Sign In"}
                </GoldButton>
              </form>
            ) : (
              <form onSubmit={registerForm.handleSubmit(handleRegisterSubmit)} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-gold-warm mb-1">Display Name</label>
                  <input
                    type="text"
                    {...registerForm.register("displayName")}
                    placeholder="Your Name"
                    className="w-full bg-obsidian border border-gold-fracture/60 rounded-xl px-4 py-2 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                  />
                  {registerForm.formState.errors.displayName && (
                    <p className="text-[11px] text-red-400 mt-0.5">{registerForm.formState.errors.displayName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gold-warm mb-1">Username</label>
                  <input
                    type="text"
                    {...registerForm.register("username")}
                    placeholder="curator_alex"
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
                    placeholder="alex@domain.com"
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
              onClick={handleOpenGoogleFlow}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-obsidian hover:bg-white/5 border border-white/10 hover:border-gold-antique/30 rounded-full text-xs font-medium text-gold-warm transition-all cursor-pointer"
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
              <span>Continue with Google</span>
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
                    className="text-gold-champagne font-medium hover:underline cursor-pointer"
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
                    className="text-gold-champagne font-medium hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
