import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reloadProfile = useCallback(async (userId = session?.user?.id) => {
    if (!userId) {
      setProfile(null);
      return null;
    }
    const { data, error: queryError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (queryError) throw queryError;
    setProfile(data);
    return data;
  }, [session?.user?.id]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!active) return;
      setSession(data.session);
      if (data.session?.user) await reloadProfile(data.session.user.id);
      setLoading(false);
    };
    load().catch((loadError) => {
      if (active) {
        setError(loadError.message);
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setProfile(null);
        setLoading(false);
        return;
      }
      queueMicrotask(() => {
        reloadProfile(nextSession.user.id)
          .catch((loadError) => setError(loadError.message))
          .finally(() => setLoading(false));
      });
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [reloadProfile]);

  const signIn = useCallback(async (email, password) => {
    setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) throw authError;
  }, []);

  const signUp = useCallback(async ({ email, password, displayName, username }) => {
    setError('');
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName, username } },
    });
    if (authError) throw authError;
    if (data.session && data.user) {
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        display_name: displayName,
        username: username.toLowerCase(),
      });
      if (profileError) throw profileError;
      await reloadProfile(data.user.id);
    }
    return data;
  }, [reloadProfile]);

  const signOut = useCallback(async () => {
    const { error: authError } = await supabase.auth.signOut();
    if (authError) throw authError;
  }, []);

  const value = useMemo(() => ({
    session, profile, loading, error, signIn, signUp, signOut, reloadProfile,
  }), [session, profile, loading, error, signIn, signUp, signOut, reloadProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
