import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import { reactions } from './social';

const PostSocialContext = createContext(null);
const emptyCounts = () => Object.fromEntries(reactions.map((reaction) => [reaction, 0]));
const emptyEntry = () => ({ counts: emptyCounts(), reaction: null, saved: false, loaded: false, loading: true, reacting: false, saving: false, error: '' });
const errorMessage = (error) => error?.message || 'Impossible de charger les interactions.';

export function PostSocialProvider({ userId, children }) {
  const [entries, setEntries] = useState({});
  const entriesRef = useRef({});
  const queued = useRef(new Set());
  const timer = useRef(null);
  const alive = useRef(true);

  const update = useCallback((change) => {
    if (!alive.current) return;
    entriesRef.current = change(entriesRef.current);
    setEntries(entriesRef.current);
  }, []);

  const loadBatch = useCallback(async (ids) => {
    if (!ids.length) return;
    update((current) => {
      const next = { ...current };
      ids.forEach((id) => { next[id] = { ...(next[id] || emptyEntry()), loading: true, error: '' }; });
      return next;
    });
    try {
      const [summary, saved] = await Promise.all([
        supabase.rpc('get_post_reaction_summary', { p_post_ids: ids }),
        supabase.from('saved_posts').select('post_id').eq('user_id', userId).in('post_id', ids),
      ]);
      if (summary.error || saved.error) throw summary.error || saved.error;
      const byId = new Map((summary.data || []).map((row) => [row.post_id, row]));
      const savedIds = new Set((saved.data || []).map((row) => row.post_id));
      update((current) => {
        const next = { ...current };
        ids.forEach((id) => {
          const row = byId.get(id);
          next[id] = {
            ...next[id],
            counts: { '❤️': Number(row?.heart || 0), '🔥': Number(row?.fire || 0), '💪': Number(row?.muscle || 0), '😂': Number(row?.laugh || 0) },
            reaction: row?.own_reaction || null,
            saved: savedIds.has(id),
            loaded: true,
            loading: false,
            error: '',
          };
        });
        return next;
      });
    } catch (error) {
      update((current) => {
        const next = { ...current };
        ids.forEach((id) => { next[id] = { ...next[id], loading: false, error: errorMessage(error) }; });
        return next;
      });
      throw error;
    }
  }, [update, userId]);

  const ensure = useCallback((id) => {
    if (!id || entriesRef.current[id]) return;
    update((current) => ({ ...current, [id]: emptyEntry() }));
    queued.current.add(id);
    if (timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      const ids = [...queued.current];
      queued.current.clear();
      for (let index = 0; index < ids.length; index += 100) {
        loadBatch(ids.slice(index, index + 100)).catch(() => {});
      }
    }, 0);
  }, [loadBatch, update]);

  useEffect(() => {
    alive.current = true;
    const refresh = (event) => {
      const ids = Object.keys(entriesRef.current).filter((id) => {
        const entry = entriesRef.current[id];
        return !entry.loading && !entry.reacting && !entry.saving;
      });
      for (let index = 0; index < ids.length; index += 100) {
        event.detail.tasks.push(loadBatch(ids.slice(index, index + 100)));
      }
    };
    window.addEventListener('axia:pull-refresh', refresh);
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
      timer.current = null;
      for (const id of queued.current) delete entriesRef.current[id];
      queued.current.clear();
      window.removeEventListener('axia:pull-refresh', refresh);
    };
  }, [loadBatch]);

  const react = useCallback(async (id, reaction) => {
    const previous = entriesRef.current[id];
    if (!previous?.loaded || previous.loading || previous.reacting || ![...reactions, null].includes(reaction) || previous.reaction === reaction) return;
    const counts = { ...previous.counts };
    if (previous.reaction) counts[previous.reaction] = Math.max(0, counts[previous.reaction] - 1);
    if (reaction) counts[reaction] += 1;
    update((current) => ({ ...current, [id]: { ...current[id], reaction, counts, reacting: true, error: '' } }));
    try {
      let query;
      if (!reaction) query = supabase.from('likes').delete().eq('post_id', id).eq('user_id', userId);
      else if (previous.reaction) query = supabase.from('likes').update({ reaction }).eq('post_id', id).eq('user_id', userId);
      else query = supabase.from('likes').insert({ post_id: id, user_id: userId, reaction });
      const { data, error } = await query.select('post_id').maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('La réaction n’a pas été enregistrée.');
      update((current) => ({ ...current, [id]: { ...current[id], reacting: false } }));
    } catch (error) {
      update((current) => ({ ...current, [id]: { ...current[id], reaction: previous.reaction, counts: previous.counts, reacting: false, error: errorMessage(error) } }));
    }
  }, [update, userId]);

  const toggleSaved = useCallback(async (id) => {
    const entry = entriesRef.current[id];
    if (!entry?.loaded || entry.loading || entry.saving) return;
    update((current) => ({ ...current, [id]: { ...current[id], saving: true, error: '' } }));
    try {
      const query = entry.saved
        ? supabase.from('saved_posts').delete().eq('post_id', id).eq('user_id', userId)
        : supabase.from('saved_posts').insert({ post_id: id, user_id: userId });
      const { data, error } = await query.select('post_id').maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('La modification n’a pas été enregistrée.');
      update((current) => ({ ...current, [id]: { ...current[id], saved: !entry.saved, saving: false } }));
      window.dispatchEvent(new Event('axia:saved-posts-changed'));
    } catch (error) {
      update((current) => ({ ...current, [id]: { ...current[id], saving: false, error: errorMessage(error) } }));
    }
  }, [update, userId]);

  return <PostSocialContext.Provider value={{ entries, ensure, react, toggleSaved, retry: (id) => loadBatch([id]).catch(() => {}) }}>{children}</PostSocialContext.Provider>;
}

export function usePostSocial(id) {
  const context = useContext(PostSocialContext);
  useEffect(() => { context.ensure(id); }, [context.ensure, id]);
  return { ...context, entry: context.entries[id] };
}
