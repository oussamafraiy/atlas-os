import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { Activity, ActivityType } from '@/types';

interface ActivityState {
  activities: Activity[];
  loading: boolean;

  load: (userId: string) => Promise<void>;
  addActivity: (type: ActivityType, description: string) => Promise<void>;
}

export const useActivityStore = create<ActivityState>((set) => ({
  activities: [],
  loading: false,

  load: async (userId) => {
    set({ loading: true });
    const { data } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
      .limit(50);
    const activities: Activity[] = (data || []).map((r: any) => ({
      id: r.id, type: r.type as ActivityType, description: r.description, timestamp: r.timestamp,
    }));
    set({ activities, loading: false });
  },

  addActivity: async (type, description) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const timestamp = Date.now();
    const { data } = await supabase.from('activities').insert({
      user_id: user.id, type, description, timestamp,
    }).select().single();
    if (data) {
      set((state) => ({
        activities: [
          { id: data.id, type: data.type as ActivityType, description: data.description, timestamp: data.timestamp },
          ...state.activities,
        ].slice(0, 50),
      }));
    }
  },
}));
