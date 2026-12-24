import React, { createContext, useContext, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { ensureSupabaseClient, getSupabaseClient } from "../lib/supabase";
import type { CustomerSegment, UserProfile } from "../types";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  supabaseReady: boolean;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    boisarArea: string;
    defaultAddress: string;
    customerSegment: CustomerSegment;
  }) => Promise<{ error: string | null; needsEmailVerification?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const LOCAL_DEMO_USER_KEY = "lbh_demo_user_v1";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [supabaseReady, setSupabaseReady] = useState(false);

  const loadProfile = async (uid: string, emailFallback = "") => {
    const client = getSupabaseClient();
    if (!client) return;
    const { data } = await client.from("profiles").select("*").eq("id", uid).maybeSingle();
    if (data) {
      setProfile(data as UserProfile);
    } else {
      setProfile({
        id: uid,
        full_name: "",
        phone: "",
        email: emailFallback,
        customer_segment: "office",
        boisar_area: "Boisar West (Station Area)",
        default_address: "",
      });
    }
  };

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      const { client, configured } = await ensureSupabaseClient();
      if (!mounted) return;
      setSupabaseReady(configured);

      if (client) {
        const { data } = await client.auth.getSession();
        if (!mounted) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session?.user) {
          await loadProfile(data.session.user.id, data.session.user.email ?? "");
        }
        const sub = client.auth.onAuthStateChange(async (_event, nextSession) => {
          setSession(nextSession);
          setUser(nextSession?.user ?? null);
          if (nextSession?.user) {
            await loadProfile(nextSession.user.id, nextSession.user.email ?? "");
          } else {
            setProfile(null);
          }
        });
        unsubscribe = () => sub.data.subscription.unsubscribe();
      } else {
        // Local preview session fallback when Supabase env vars haven't been pasted yet
        try {
          const saved = localStorage.getItem(LOCAL_DEMO_USER_KEY);
          if (saved) {
            const parsed = JSON.parse(saved) as { user: User; profile: UserProfile };
            setUser(parsed.user);
            setProfile(parsed.profile);
          }
        } catch {
          // ignore
        }
      }
      if (mounted) setLoading(false);
    })();

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const signUp: AuthContextValue["signUp"] = async ({
    email,
    password,
    fullName,
    phone,
    boisarArea,
    defaultAddress,
    customerSegment,
  }) => {
    const { client } = await ensureSupabaseClient();
    if (client) {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            boisar_area: boisarArea,
            default_address: defaultAddress,
            customer_segment: customerSegment,
          },
        },
      });
      if (error) return { error: error.message };
      if (data.user && data.session) {
        await client.from("profiles").upsert({
          id: data.user.id,
          full_name: fullName,
          phone,
          email,
          boisar_area: boisarArea,
          default_address: defaultAddress,
          customer_segment: customerSegment,
        });
        await loadProfile(data.user.id, email);
        return { error: null, needsEmailVerification: false };
      }
      return { error: null, needsEmailVerification: !data.session };
    }

    // Preview fallback user account
    const demoId = `preview-${Date.now()}`;
    const demoUser = { id: demoId, email } as User;
    const demoProfile: UserProfile = {
      id: demoId,
      full_name: fullName,
      phone,
      email,
      boisar_area: boisarArea,
      default_address: defaultAddress,
      customer_segment: customerSegment,
    };
    localStorage.setItem(LOCAL_DEMO_USER_KEY, JSON.stringify({ user: demoUser, profile: demoProfile }));
    setUser(demoUser);
    setProfile(demoProfile);
    return { error: null, needsEmailVerification: false };
  };

  const signIn: AuthContextValue["signIn"] = async (email, password) => {
    const { client } = await ensureSupabaseClient();
    if (client) {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      return { error: null };
    }
    const demoId = `preview-${Date.now()}`;
    const demoUser = { id: demoId, email } as User;
    const demoProfile: UserProfile = {
      id: demoId,
      full_name: email.split("@")[0] || "Boisar Customer",
      phone: "",
      email,
      boisar_area: "Boisar West (Station Area)",
      default_address: "",
      customer_segment: "office",
    };
    localStorage.setItem(LOCAL_DEMO_USER_KEY, JSON.stringify({ user: demoUser, profile: demoProfile }));
    setUser(demoUser);
    setProfile(demoProfile);
    return { error: null };
  };

  const signOut = async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    localStorage.removeItem(LOCAL_DEMO_USER_KEY);
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const updateProfile: AuthContextValue["updateProfile"] = async (updates) => {
    if (!user) return { error: "Not signed in" };
    const nextProfile: UserProfile = {
      ...(profile ?? {
        id: user.id,
        full_name: "",
        phone: "",
        email: user.email ?? "",
        customer_segment: "office",
        boisar_area: "Boisar West (Station Area)",
        default_address: "",
      }),
      ...updates,
    };

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from("profiles").upsert(nextProfile);
      if (error) return { error: error.message };
    } else {
      localStorage.setItem(
        LOCAL_DEMO_USER_KEY,
        JSON.stringify({ user, profile: nextProfile })
      );
    }
    setProfile(nextProfile);
    return { error: null };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        supabaseReady,
        signUp,
        signIn,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
