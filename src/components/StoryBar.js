import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Avatar, colors, ErrorText } from './ui';

export default function StoryBar() {
  const navigation = useNavigation();
  const { session, profile } = useAuth();
  const [stories, setStories] = useState([]);
  const [error, setError] = useState('');

  const loadStories = useCallback(async () => {
    const { data, error: queryError } = await supabase
      .from('stories')
      .select('id,user_id,media_url,expires_at,created_at')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: true });
    if (queryError) throw queryError;
    const userIds = [...new Set((data || []).map((story) => story.user_id))];
    let profiles = [];
    if (userIds.length) {
      const { data: rows, error: profileError } = await supabase
        .from('profiles').select('id,display_name,avatar_url').in('id', userIds);
      if (profileError) throw profileError;
      profiles = rows || [];
    }
    const byId = new Map(profiles.map((row) => [row.id, row]));
    setStories((data || []).map((story) => ({ ...story, profile: byId.get(story.user_id) })));
    setError('');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStories().catch((loadError) => setError(loadError.message));
    }, 0);
    return () => clearTimeout(timer);
  }, [loadStories]);

  const grouped = stories.reduce((groups, story) => {
    groups[story.user_id] ||= [];
    groups[story.user_id].push(story);
    return groups;
  }, {});

  return (
    <View style={{ marginVertical: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16 }}>
        <Pressable onPress={() => navigation.navigate('CreateStory')} style={{ alignItems: 'center', width: 66 }}>
          <View style={{ borderWidth: 2, borderColor: colors.accent, borderRadius: 36, padding: 3 }}>
            <Avatar uri={profile?.avatar_url} name={profile?.display_name || 'Vous'} size={54} />
            <Text style={{ position: 'absolute', right: -2, bottom: -3, color: colors.text, backgroundColor: colors.accent, borderRadius: 12, paddingHorizontal: 5 }}>+</Text>
          </View>
          <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 11, marginTop: 5 }}>Votre story</Text>
        </Pressable>
        {Object.entries(grouped).filter(([userId]) => userId !== session?.user?.id).map(([userId, userStories]) => {
          const first = userStories[0];
          return (
            <Pressable
              key={userId}
              onPress={() => navigation.navigate('StoryViewer', { userStories })}
              style={{ alignItems: 'center', width: 66 }}
            >
              <View style={{ borderWidth: 2, borderColor: colors.accent, borderRadius: 36, padding: 3 }}>
                {first.profile?.avatar_url
                  ? <Image source={{ uri: first.profile.avatar_url }} style={{ width: 54, height: 54, borderRadius: 27 }} />
                  : <Avatar name={first.profile?.display_name} size={54} />}
              </View>
              <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 11, marginTop: 5 }}>
                {first.profile?.display_name || 'Sportif'}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <ErrorText>{error}</ErrorText>
    </View>
  );
}
