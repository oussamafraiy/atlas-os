"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient } from "../../client";
import {
  signUp as authSignUp,
  signIn as authSignIn,
  signOut as authSignOut,
  signInWithGoogle as authSignInWithGoogle,
  resetPassword as authResetPassword,
  updatePassword as authUpdatePassword,
} from "../services/auth-service";
import type { AuthContextValue, AuthResult } from "../types/auth-types";
import type { User, Session } from "@supabase/supabase-js";

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (
      process.env.NODE_ENV === "development" &&
      (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    ) {
      setIsLoading(false);
      return;
    }

    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      return authSignIn(email, password);
    },
    []
  );

  const signUp = useCallback(
    async (email: string, password: string, displayName: string): Promise<AuthResult> => {
      return authSignUp(email, password, displayName);
    },
    []
  );

  const signOut = useCallback(async () => {
    await authSignOut();
    setUser(null);
    setSession(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await authSignInWithGoogle();
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    return authResetPassword(email);
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    return authUpdatePassword(password);
  }, []);

  const refreshSession = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.refreshSession();
    setSession(data.session);
    setUser(data.session?.user ?? null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isLoading,
      signIn,
      signUp,
      signOut,
      signInWithGoogle,
      resetPassword,
      updatePassword,
      refreshSession,
    }),
    [user, session, isLoading, signIn, signUp, signOut, signInWithGoogle, resetPassword, updatePassword, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
