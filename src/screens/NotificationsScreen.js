import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { supabase } from '../lib/supabase';
import { Avatar, Card, colors, ErrorText, Loading, Screen } from '../components/ui';

const icons = { like: '❤️', comment: '💬', follow: '👤', personal_record: '🏆', workout: '💪' };

export default function NotificationsScreen({ navigation }) {
  const { session } = useAuth();
  const { pushError, reloadUnread } = useNotifications();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [notifications, groups] = await Promise.all([
      supabase.from('notifications').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(100),
      supabase.from('notification_groups').select('*').eq('user_id', session.user.id).order('updated_at', { ascending: false }).limit(100),
    ]);
    const queryError = notifications.error || groups.error;
    if (queryError) throw queryError;
    const combined = [
      ...(notifications.data || []).map((row) => ({ ...row, source: 'notification', time: row.created_at })),
      ...(groups.data || []).map((row) => ({ ...row, source: 'group', time: row.updated_at || row.created_at })),
    ].sort((a, b) => new Date(b.time) - new Date(a.time));
    const actorIds = [...new Set(combined.map((item) => item.actor_id).filter(Boolean))];
    let profiles = [];
    if (actorIds.length) {
      const { data, error: profileError } = await supabase.from('profiles')
        .select('id,display_name,username,avatar_url').in('id', actorIds);
      if (profileError) throw profileError;
      profiles = data || [];
    }
    const byId = new Map(profiles.map((row) => [row.id, row]));
    setItems(combined.map((item) => ({ ...item, actor: byId.get(item.actor_id) })));
    const updates = await Promise.all([
      supabase.from('notifications').update({ read: true }).eq('user_id', session.user.id).eq('read', false),
      supabase.from('notification_groups').update({ read: true }).eq('user_id', session.user.id).eq('read', false),
    ]);
    const updateError = updates.find((result) => result.error)?.error;
    if (updateError) throw updateError;
    await reloadUnread();
  }, [reloadUnread, session.user.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const open = (item) => {
    if (item.post_id) navigation.navigate('Comments', { postId: item.post_id });
    else if (item.actor_id) navigation.navigate('PublicProfile', { userId: item.actor_id });
  };

  return (
    <Screen>
      {pushError ? <ErrorText>Notifications push : {pushError}</ErrorText> : null}
      {error ? <ErrorText>{error}</ErrorText> : null}
      {loading ? <Loading /> : (
        <FlatList
          data={items}
          keyExtractor={(item) => `${item.source}-${item.id}`}
          renderItem={({ item }) => {
            const actorName = item.actor?.display_name || item.actor?.username || item.last_actor_name || 'Un membre';
            const message = item.content || (item.type === 'like'
              ? `${actorName}${Number(item.actors_count) > 1 ? ` et ${item.actors_count - 1} personnes` : ''} aime votre publication.`
              : item.type === 'follow' ? `${actorName} vous suit maintenant.` : `${actorName} vous a envoyé une notification.`);
            return (
              <Pressable onPress={() => open(item)}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, opacity: item.read ? 0.65 : 1 }}>
                  <Avatar uri={item.actor?.avatar_url} name={actorName} size={42} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, lineHeight: 20 }}>{icons[item.type] || '🔔'}  {message}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{new Date(item.time).toLocaleString('fr-FR')}</Text>
                  </View>
                  {!item.read ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} /> : null}
                </Card>
              </Pressable>
            );
          }}
          ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', marginTop: 24 }}>Aucune notification.</Text>}
        />
      )}
    </Screen>
  );
}
