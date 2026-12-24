import { create } from 'zustand';
import { supabase } from './supabase';
import { setMediaCacheOwner } from './media';

const profileColumns = 'id,username,display_name,avatar_url,bio,gym_bro_id,bench_1rm,deadlift_1rm,squat_1rm,gym_presence_visible,weight_kg,height_cm,bmi';
let hasActiveProgramColumn = true;

async function loadProfile(userId) {
  const query = () => supabase.from('profiles')
    .select(hasActiveProgramColumn ? `${profileColumns},active_program_id` : profileColumns).eq('id', userId).maybeSingle();
  let result = await query();
  if (result.error?.code === '42703' && result.error.message.includes('active_program_id')) {
    hasActiveProgramColumn = false;
    result = await query();
  }
  return result;
}

async function ensureProfile(user) {
  const { data: existing, error: lookupError } = await supabase.from('profiles')
    .select('id').eq('id', user.id).maybeSingle();
  if (lookupError) throw lookupError;
  if (existing) return existing;

  const metadata = user.user_metadata || {};
  const base = (metadata.username || user.email?.split('@')[0] || 'axia')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'axia';
  const { error: insertError } = await supabase.from('profiles').upsert({
    id: user.id,
    username: `${base}_${user.id.slice(0, 6)}`,
    display_name: metadata.display_name || metadata.name || user.email?.split('@')[0] || 'Athlète Axia',
    bench_1rm: Number(metadata.bench_1rm) || 0,
    deadlift_1rm: Number(metadata.deadlift_1rm) || 0,
    squat_1rm: Number(metadata.squat_1rm) || 0,
  }, { onConflict: 'id', ignoreDuplicates: true });
  if (insertError) throw insertError;
  return { id: user.id };
}

export const useAuthStore = create((set, get) => ({
  session: null,
  profile: null,
  ready: false,
  error: '',
  initialized: false,
  initialize: async () => {
    if (get().initialized) return;
    set({ initialized: true });
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      set({ ready: true, error: error.message });
      return;
    }
    setMediaCacheOwner(data.session?.user?.id || null);
    if (data.session?.user) {
      try {
        await ensureProfile(data.session.user);
        const { data: profile, error: profileError } = await loadProfile(data.session.user.id);
        if (profileError) throw profileError;
        set({ session: data.session, profile, ready: true });
      } catch (loadError) {
        set({ session: data.session, ready: true, error: loadError.message });
      }
    } else {
      set({ session: null, profile: null, ready: true });
    }

    supabase.auth.onAuthStateChange((_event, session) => {
      if (get().session?.user?.id !== session?.user?.id) setMediaCacheOwner(session?.user?.id || null);
      set({ session, error: '' });
      if (!session?.user) {
        set({ profile: null });
        return;
      }
      queueMicrotask(async () => {
        try {
          await ensureProfile(session.user);
          const { data: profile, error: profileError } = await loadProfile(session.user.id);
          if (profileError) throw profileError;
          set({ profile, error: '' });
        } catch (loadError) {
          set({ error: loadError.message });
        }
      });
    });
  },
  refreshProfile: async () => {
    const userId = get().session?.user?.id;
    if (!userId) return;
    const { data, error } = await loadProfile(userId);
    if (error) throw error;
    set({ profile: data });
  },
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
}));
