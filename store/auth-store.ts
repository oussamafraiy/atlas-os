import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { AtlasUser } from '@/types';

interface AuthState {
  isAuthenticated: boolean;
  user: AtlasUser | null;
  loginError: string | null;
  registerError: string | null;
  isLoading: boolean;
  initialized: boolean;

  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<boolean>;
  clearErrors: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,
  loginError: null,
  registerError: null,
  isLoading: false,
  initialized: false,

  initialize: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('name, email, role, avatar')
        .eq('id', session.user.id)
        .single();
      set({
        isAuthenticated: true,
        user: profile ? { name: profile.name, email: profile.email, role: profile.role, avatar: profile.avatar || undefined } : { name: session.user.email?.split('@')[0] || '', email: session.user.email || '', role: '' },
        initialized: true,
      });
    } else {
      set({ isAuthenticated: false, user: null, initialized: true });
    }

    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, email, role, avatar')
          .eq('id', session.user.id)
          .single();
        set({
          isAuthenticated: true,
          user: profile ? { name: profile.name, email: profile.email, role: profile.role, avatar: profile.avatar || undefined } : { name: session.user.email?.split('@')[0] || '', email: session.user.email || '', role: '' },
          loginError: null,
          registerError: null,
        });
      } else if (event === 'SIGNED_OUT') {
        set({ isAuthenticated: false, user: null });
      }
    });
  },

  login: async (email, password) => {
    set({ isLoading: true, loginError: null });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ loginError: error.message, isLoading: false });
    } else {
      set({ isLoading: false });
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true, registerError: null });
    if (!name.trim() || !email.trim() || !password.trim()) {
      set({ registerError: 'All fields are required', isLoading: false });
      return false;
    }
    if (password.length < 6) {
      set({ registerError: 'Password must be at least 6 characters', isLoading: false });
      return false;
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) {
      set({ registerError: error.message, isLoading: false });
      return false;
    }
    set({ isLoading: false, registerError: 'Check your email for the confirmation link.' });
    return true;
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ isAuthenticated: false, user: null, loginError: null, registerError: null });
  },

  forgotPassword: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
    });
    return !error;
  },

  clearErrors: () => set({ loginError: null, registerError: null }),
}));
