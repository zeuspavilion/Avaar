"use client";

/**
 * Demo auth + usage store for Persona AI.
 *
 * Everything lives in localStorage — there is no real backend user table and
 * no payment gateway yet. Buying a plan simply flips `plan` on the account,
 * which is what unlocks the studio. Swap `readDB`/`writeDB` for API calls when
 * the real auth service lands.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { PlanId } from "./plans";
import { PLANS } from "./plans";

export type Role = "user" | "admin";

export interface Account {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  plan: PlanId | null;
  minutesUsed: number;
  createdAt: string;
  lastActive: string;
}

export interface RenderJob {
  id: string;
  ownerEmail: string;
  title: string;
  script: string;
  language: string;
  minutes: number;
  status: "cancelled" | "queued" | "processing" | "done" | "error";
  createdAt: string;
}

interface DB {
  accounts: Account[];
  renders: RenderJob[];
  sessionEmail: string | null;
}

const STORAGE_KEY = "personaai.db.v1";

/** The two demo logins + the founder/admin login. Shown on the sign-in page. */
export const DEMO_CREDENTIALS = [
  {
    label: "Creator account",
    email: "demo@personaai.in",
    password: "persona123",
  },
  {
    label: "Studio account",
    email: "studio@personaai.in",
    password: "studio123",
  },
];

export const ADMIN_CREDENTIAL = {
  label: "Admin console",
  email: "admin@personaai.in",
  password: "admin@2026",
};

const SEED: DB = {
  sessionEmail: null,
  accounts: [
    {
      id: "acc_demo",
      name: "Demo Creator",
      email: "demo@personaai.in",
      password: "persona123",
      role: "user",
      plan: "creator",
      minutesUsed: 128,
      createdAt: "2026-04-02T09:12:00.000Z",
      lastActive: "2026-07-24T16:40:00.000Z",
    },
    {
      id: "acc_studio",
      name: "Nova Studios",
      email: "studio@personaai.in",
      password: "studio123",
      role: "user",
      plan: "studio",
      minutesUsed: 743,
      createdAt: "2026-02-18T11:05:00.000Z",
      lastActive: "2026-07-26T08:20:00.000Z",
    },
    {
      id: "acc_admin",
      name: "Zia Momin",
      email: "admin@personaai.in",
      password: "admin@2026",
      role: "admin",
      plan: null,
      minutesUsed: 0,
      createdAt: "2026-01-04T06:00:00.000Z",
      lastActive: "2026-07-26T09:44:00.000Z",
    },
    {
      id: "acc_rhea",
      name: "Rhea Menon",
      email: "rhea@edudesk.in",
      password: "rhea1234",
      role: "user",
      plan: "professional",
      minutesUsed: 612,
      createdAt: "2026-03-11T13:30:00.000Z",
      lastActive: "2026-07-25T19:02:00.000Z",
    },
    {
      id: "acc_karan",
      name: "Karan Deshmukh",
      email: "karan@growthlab.co",
      password: "karan1234",
      role: "user",
      plan: "creator",
      minutesUsed: 291,
      createdAt: "2026-05-27T07:45:00.000Z",
      lastActive: "2026-07-23T10:15:00.000Z",
    },
    {
      id: "acc_aisha",
      name: "Aisha Qureshi",
      email: "aisha@lingua.app",
      password: "aisha1234",
      role: "user",
      plan: null,
      minutesUsed: 0,
      createdAt: "2026-07-19T15:22:00.000Z",
      lastActive: "2026-07-19T15:40:00.000Z",
    },
  ],
  renders: [
    {
      id: "job_9f21",
      ownerEmail: "studio@personaai.in",
      title: "Q3 brand explainer — Hindi cut",
      script: "Namaste, aaj main aapko dikhata hoon…",
      language: "hi",
      minutes: 6.4,
      status: "done",
      createdAt: "2026-07-26T07:10:00.000Z",
    },
    {
      id: "job_71ac",
      ownerEmail: "rhea@edudesk.in",
      title: "Module 4 — Thermodynamics lecture",
      script: "In this module we look at the first law…",
      language: "en",
      minutes: 12.2,
      status: "done",
      createdAt: "2026-07-25T18:44:00.000Z",
    },
    {
      id: "job_4b03",
      ownerEmail: "demo@personaai.in",
      title: "Reel script — launch teaser",
      script: "Three things nobody tells you about…",
      language: "en",
      minutes: 0.9,
      status: "done",
      createdAt: "2026-07-24T16:20:00.000Z",
    },
    {
      id: "job_22de",
      ownerEmail: "karan@growthlab.co",
      title: "Cold outreach avatar — batch 12",
      script: "Hi Priya, saw your post about…",
      language: "en",
      minutes: 2.1,
      status: "error",
      createdAt: "2026-07-23T09:58:00.000Z",
    },
    {
      id: "job_88fa",
      ownerEmail: "studio@personaai.in",
      title: "Onboarding walkthrough — Tamil",
      script: "வணக்கம், இந்த வீடியோவில்…",
      language: "en",
      minutes: 8.7,
      status: "done",
      createdAt: "2026-07-22T12:05:00.000Z",
    },
  ],
};

function loadDB(): DB {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw) as DB;
    if (!parsed.accounts?.length) return SEED;
    // Rename the demo admin account in data saved by earlier builds.
    const admin = parsed.accounts.find((a) => a.id === "acc_admin");
    if (admin && admin.name !== "Zia Momin") {
      admin.name = "Zia Momin";
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return SEED;
  }
}

/**
 * Module-level external store. React subscribes via useSyncExternalStore, which
 * hydrates from the server snapshot and then swaps in the localStorage snapshot
 * on its own — no setState-in-effect, no hydration mismatch.
 */
let cache: DB | null = null;
const listeners = new Set<() => void>();

function readDB(): DB {
  if (cache === null) cache = loadDB();
  return cache;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getServerSnapshot(): DB {
  return SEED;
}

function writeDB(db: DB) {
  cache = db;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }
  listeners.forEach((listener) => listener());
}

/** false during SSR and the hydration pass, true once running on the client. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

interface SessionValue {
  /** false until localStorage has been read — pages should show a skeleton */
  ready: boolean;
  user: Account | null;
  accounts: Account[];
  renders: RenderJob[];
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (
    name: string,
    email: string,
    password: string,
  ) => { ok: boolean; error?: string };
  logout: () => void;
  activatePlan: (plan: PlanId) => void;
  addRender: (job: Omit<RenderJob, "ownerEmail" | "createdAt">) => void;
  updateRender: (id: string, patch: Partial<RenderJob>) => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const db = useSyncExternalStore(subscribe, readDB, getServerSnapshot);
  const ready = useHydrated();

  const commit = useCallback((next: DB) => {
    writeDB(next);
  }, []);

  const user = useMemo(
    () =>
      db.sessionEmail
        ? (db.accounts.find((a) => a.email === db.sessionEmail) ?? null)
        : null,
    [db],
  );

  const login: SessionValue["login"] = useCallback(
    (email, password) => {
      const current = readDB();
      const match = current.accounts.find(
        (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
      );
      if (!match) return { ok: false, error: "No account found with that email." };
      if (match.password !== password)
        return { ok: false, error: "Incorrect password. Try again." };

      const next: DB = {
        ...current,
        sessionEmail: match.email,
        accounts: current.accounts.map((a) =>
          a.id === match.id ? { ...a, lastActive: new Date().toISOString() } : a,
        ),
      };
      commit(next);
      return { ok: true };
    },
    [commit],
  );

  const register: SessionValue["register"] = useCallback(
    (name, email, password) => {
      const current = readDB();
      const clean = email.trim().toLowerCase();
      if (current.accounts.some((a) => a.email.toLowerCase() === clean))
        return { ok: false, error: "That email is already registered. Sign in instead." };
      if (password.length < 6)
        return { ok: false, error: "Password must be at least 6 characters." };

      const now = new Date().toISOString();
      const account: Account = {
        id: "acc_" + Math.random().toString(36).slice(2, 9),
        name: name.trim() || "New creator",
        email: clean,
        password,
        role: "user",
        plan: null,
        minutesUsed: 0,
        createdAt: now,
        lastActive: now,
      };
      commit({
        ...current,
        accounts: [...current.accounts, account],
        sessionEmail: account.email,
      });
      return { ok: true };
    },
    [commit],
  );

  const logout = useCallback(() => {
    commit({ ...readDB(), sessionEmail: null });
  }, [commit]);

  const activatePlan: SessionValue["activatePlan"] = useCallback(
    (plan) => {
      const current = readDB();
      if (!current.sessionEmail) return;
      commit({
        ...current,
        accounts: current.accounts.map((a) =>
          a.email === current.sessionEmail ? { ...a, plan } : a,
        ),
      });
    },
    [commit],
  );

  const addRender: SessionValue["addRender"] = useCallback(
    (job) => {
      const current = readDB();
      if (!current.sessionEmail) return;
      commit({
        ...current,
        renders: [
          {
            ...job,
            ownerEmail: current.sessionEmail,
            createdAt: new Date().toISOString(),
          },
          ...current.renders,
        ],
      });
    },
    [commit],
  );

  const updateRender: SessionValue["updateRender"] = useCallback(
    (id, patch) => {
      const current = readDB();
      const target = current.renders.find((r) => r.id === id);
      const minutesDelta =
        patch.status === "done" && target && target.status !== "done"
          ? target.minutes
          : 0;

      commit({
        ...current,
        renders: current.renders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        accounts: current.accounts.map((a) =>
          minutesDelta && a.email === target?.ownerEmail
            ? {
                ...a,
                minutesUsed: Math.round((a.minutesUsed + minutesDelta) * 10) / 10,
              }
            : a,
        ),
      });
    },
    [commit],
  );

  const value: SessionValue = {
    ready,
    user,
    accounts: db.accounts,
    renders: db.renders,
    login,
    register,
    logout,
    activatePlan,
    addRender,
    updateRender,
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}

/** Minutes included in an account's plan (0 when they have no plan). */
export function planMinutes(account: Account | null): number {
  if (!account?.plan) return 0;
  return PLANS.find((p) => p.id === account.plan)?.minutes ?? 0;
}
