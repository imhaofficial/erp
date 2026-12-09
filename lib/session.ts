/**
 * Nizam — frontend-only demo session.
 *
 * There is no auth server in this phase. Credentials are accepted locally,
 * a fictional user session is written to localStorage, and the workspace is
 * opened. No password is ever transmitted or stored.
 */

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  companyName: string;
  companyCity: string;
  vatNumber: string;
  role: string;
  signedInAt: string;
};

const SESSION_KEY = "nizam-ksa-session-v1";

export function readSession(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionUser;
    return parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

export function writeSession(user: SessionUser) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    /* Private mode — the session simply does not persist. */
  }
}

export function clearSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignored */
  }
}

/** Builds the demo user from the sign-in form. */
export function buildSession(input: {
  email: string;
  fullName?: string;
  companyName?: string;
  companyCity?: string;
  vatNumber?: string;
}): SessionUser {
  const local = input.email.split("@")[0] ?? "user";
  const derivedName = local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    id: "usr-demo-001",
    name: input.fullName?.trim() || derivedName || "Nadia Al Mansoori",
    email: input.email,
    companyName: input.companyName?.trim() || "Nizam Integrated Services",
    companyCity: input.companyCity?.trim() || "Riyadh",
    vatNumber: input.vatNumber?.trim() || "100234567800003",
    role: "Operations Director",
    signedInAt: new Date().toISOString(),
  };
}
