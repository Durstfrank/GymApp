import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase';
import { splitSocialText } from './social';

export function SocialText({ text }) {
  return splitSocialText(text).map((part, index) => {
    if (part.type === 'text') return part.value;
    const path = part.type === 'mention' ? '/member/' : '/tag/';
    return <Link key={`${index}-${part.value}`} className="social-link" to={`${path}${encodeURIComponent(part.value.slice(1))}`}>{part.value}</Link>;
  });
}

export function MentionInput({ userId, value, onChange, multiline = false, ...props }) {
  const inputRef = useRef(null);
  const [caret, setCaret] = useState(0);
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState('');
  const match = value.slice(0, caret).match(/(?:^|[^\p{L}\p{N}_.@#-])@([\p{L}\p{N}_.-]*)$/u);
  const prefix = match?.[1];

  useEffect(() => {
    let active = true;
    if (prefix === undefined) {
      return () => { active = false; };
    }
    setSuggestions([]);
    setError('');
    const timer = setTimeout(async () => {
      try {
        const escaped = prefix.replace(/[\\%_]/g, '\\$&');
        const { data, error: searchError } = await supabase.from('follows')
          .select('following:profiles!follows_following_id_fkey!inner(id,username,display_name)')
          .eq('follower_id', userId).ilike('following.username', `${escaped}%`).limit(8);
        if (searchError) throw searchError;
        if (active) setSuggestions((data || []).map((row) => row.following).filter(Boolean));
      } catch (searchError) {
        if (active) { setSuggestions([]); setError(searchError.message || 'Recherche de mentions impossible.'); }
      }
    }, 150);
    return () => { active = false; clearTimeout(timer); };
  }, [prefix, userId]);

  const choose = (person) => {
    const start = caret - prefix.length - 1;
    const remaining = value.slice(caret).replace(/^[\p{L}\p{N}_.-]*/u, '');
    const inserted = `@${person.username} `;
    onChange(value.slice(0, start) + inserted + remaining);
    const nextCaret = start + inserted.length;
    setCaret(nextCaret);
    setSuggestions([]);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(nextCaret, nextCaret);
    });
  };
  const Component = multiline ? 'textarea' : 'input';
  return <div className="mention-input">
    <Component {...props} ref={inputRef} value={value} onChange={(event) => { onChange(event.target.value); setCaret(event.target.selectionStart ?? event.target.value.length); }} onSelect={(event) => setCaret(event.currentTarget.selectionStart ?? 0)} />
    {prefix !== undefined && suggestions.length > 0 && <div className="mention-suggestions" aria-label="Suggestions de mentions">
      {suggestions.map((person) => <button key={person.id} type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => choose(person)}><b>@{person.username}</b><span>{person.display_name}</span></button>)}
    </div>}
    {prefix !== undefined && error && <small className="error" role="alert">{error}</small>}
  </div>;
}
