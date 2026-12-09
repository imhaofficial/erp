import { create } from "zustand";
import {
  apiFetch,
  ApiError,
  setAccessToken,
  setOnUnauthenticated,
} from "./api";

export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  companyId: string;
  role: { id: string; key: string; name: string; permissions: string[] };
};

export type AuthPayload = {
  accessToken: string;
  tokenType: string;
  expiresIn: number | string;
  user: AuthUser;
};

type Status = "idle" | "loading" | "authenticated" | "unauthenticated";

type AuthState = {
  user: AuthUser | null;
  status: Status;
  bootstrap: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
};

export type SignUpInput = {
  fullName: string;
  email: string;
  password: string;
  companyName: string;
  companyCity?: string;
  vatNumber?: string;
};

function applySession(
  payload: AuthPayload,
  set: (s: Partial<AuthState>) => void,
) {
  setAccessToken(payload.accessToken);
  set({ user: payload.user, status: "authenticated" });
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: "idle",

  /** Call once on app mount. Attempts silent refresh (cookie-based). */
  async bootstrap() {
    if (get().status === "authenticated") return;
    set({ status: "loading" });
    try {
      const payload = await apiFetch<AuthPayload>(
        "/auth/refresh",
        { method: "POST" },
        { retry: false },
      );
      applySession(payload, set);
    } catch {
      setAccessToken(null);
      set({ user: null, status: "unauthenticated" });
    }
  },

  async signIn(email, password) {
    const payload = await apiFetch<AuthPayload>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
      { retry: false },
    );
    applySession(payload, set);
  },

  async signUp(input) {
    const payload = await apiFetch<AuthPayload>(
      "/auth/register",
      { method: "POST", body: JSON.stringify(input) },
      { retry: false },
    );
    applySession(payload, set);
  },

  async signOut() {
    try {
      await apiFetch<null>(
        "/auth/logout",
        { method: "POST" },
        { retry: false },
      );
    } finally {
      setAccessToken(null);
      set({ user: null, status: "unauthenticated" });
    }
  },

  async changePassword(currentPassword, newPassword) {
    await apiFetch<null>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    // Backend revokes all sessions; force re-login.
    setAccessToken(null);
    set({ user: null, status: "unauthenticated" });
  },
}));

// Wire 401 → logout globally
setOnUnauthenticated(() => {
  setAccessToken(null);
  useAuthStore.setState({ user: null, status: "unauthenticated" });
});
