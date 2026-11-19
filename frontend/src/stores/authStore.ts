import { create } from "zustand";
import { AuthUser, LoginRequest, RegisterRequest } from "@sonora/contracts";
import { api } from "../services/api.js";

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "register";
  openAuthModal: (mode?: "login" | "register") => void;
  closeAuthModal: () => void;
  checkAuth: () => Promise<void>;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<{ verificationToken?: string }>;
  logout: () => Promise<void>;
  mockGoogleLogin: (email: string, name: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthModalOpen: false,
  authModalMode: "login",

  openAuthModal: (mode = "login") => set({ isAuthModalOpen: true, authModalMode: mode }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),

  checkAuth: async () => {
    const token = localStorage.getItem("sonora_access_token");
    if (!token) {
      set({ user: null, isLoading: false });
      return;
    }
    try {
      const user = await api.getMe();
      set({ user, isLoading: false });
    } catch {
      localStorage.removeItem("sonora_access_token");
      set({ user: null, isLoading: false });
    }
  },

  login: async (payload: LoginRequest) => {
    const { user } = await api.login(payload);
    set({ user, isAuthModalOpen: false });
  },

  register: async (payload: RegisterRequest) => {
    const res = await api.register(payload);
    return { verificationToken: res.verificationToken };
  },

  logout: async () => {
    await api.logout();
    set({ user: null });
  },

  mockGoogleLogin: async (email: string, name: string) => {
    const { user } = await api.mockGoogleLogin(email, name);
    set({ user, isAuthModalOpen: false });
  },
}));

