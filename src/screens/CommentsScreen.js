import { useCallback, useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Avatar, Button, Card, colors, ErrorText, Field, Loading, Screen } from '../components/ui';

export default function CommentsScreen({ route }) {
  const { postId, postUserId } = route.params;
  const { session, profile } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error: queryError } = await supabase.from('comments')
      .select('id,post_id,user_id,text,created_at').eq('post_id', postId).order('created_at');
    if (queryError) throw queryError;
    const userIds = [...new Set((data || []).map((comment) => comment.user_id))];
    let profiles = [];
    if (userIds.length) {
      const { data: rows, error: profileError } = await supabase.from('profiles')
        .select('id,display_name,username,avatar_url').in('id', userIds);
      if (profileError) throw profileError;
      profiles = rows || [];
    }
    const byId = new Map(profiles.map((row) => [row.id, row]));
    setComments((data || []).map((comment) => ({ ...comment, profile: byId.get(comment.user_id) })));
  }, [postId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const send = async () => {
    const value = text.trim();
    if (!value) return;
    setBusy(true);
    setError('');
    try {
      const { data, error: insertError } = await supabase.from('comments')
        .insert({ post_id: postId, user_id: session.user.id, text: value })
        .select('id,post_id,user_id,text,created_at').single();
      if (insertError) throw insertError;
      setComments((current) => [...current, { ...data, profile }]);
      setText('');
      if (postUserId && postUserId !== session.user.id) {
        const { error: notificationError } = await supabase.from('notifications').insert({
          user_id: postUserId,
          actor_id: session.user.id,
          type: 'comment',
          content: `${profile?.display_name || 'Un membre'} a commenté votre publication.`,
          read: false,
        });
        if (notificationError) throw notificationError;
      }
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      {loading ? <Loading /> : (
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card style={{ flexDirection: 'row', gap: 10 }}>
              <Avatar uri={item.profile?.avatar_url} name={item.profile?.display_name} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700' }}>{item.profile?.display_name || item.profile?.username || 'Membre'}</Text>
                <Text style={{ color: colors.text, marginTop: 4 }}>{item.text}</Text>
              </View>
            </Card>
          )}
          ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', margin: 20 }}>Soyez le premier à commenter.</Text>}
        />
      )}
      <ErrorText>{error}</ErrorText>
      <Field value={text} onChangeText={setText} placeholder="Écrire un commentaire…" />
      <Button title={busy ? 'Envoi…' : 'Envoyer'} onPress={send} disabled={busy || !text.trim()} />
    </Screen>
  );
}
