import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { captureImage, uploadImage } from '../lib/imageHelpers';
import { Button, colors, ErrorText, Field, Screen } from '../components/ui';

export default function CreatePostScreen({ navigation }) {
  const { session } = useAuth();
  const [photo, setPhoto] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [caption, setCaption] = useState('');
  const [friends, setFriends] = useState([]);
  const [tagged, setTagged] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const loadFriends = async () => {
      const { data: follows, error: followsError } = await supabase.from('follows')
        .select('following_id').eq('follower_id', session.user.id);
      if (followsError) throw followsError;
      const ids = (follows || []).map((row) => row.following_id);
      if (!ids.length) return;
      const { data, error: profileError } = await supabase.from('profiles')
        .select('id,username,display_name').in('id', ids);
      if (profileError) throw profileError;
      if (active) setFriends(data || []);
    };
    loadFriends().catch((loadError) => setError(loadError.message));
    return () => { active = false; };
  }, [session.user.id]);

  const take = async (target, camera) => {
    setError('');
    try {
      const uri = await captureImage(camera);
      if (uri) target(uri);
    } catch (captureError) {
      setError(captureError.message);
    }
  };

  const publish = async () => {
    if (!photo) {
      setError('Prenez une photo pour publier votre entraînement.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const photoUrl = await uploadImage(photo, 'posts', session.user.id);
      const selfieUrl = selfie ? await uploadImage(selfie, 'selfies', session.user.id) : null;
      const taggedCaption = tagged.length
        ? `${caption.trim()} ${tagged.map((friend) => `@${friend.username}`).join(' ')}`.trim()
        : caption.trim();
      const { error: insertError } = await supabase.from('posts').insert({
        user_id: session.user.id,
        caption: taggedCaption || null,
        photo_url: photoUrl,
        selfie_url: selfieUrl,
        music_title: 'Till I Collapse',
        music_artist: 'Eminem',
        music_auto: true,
        activity_type: 'workout',
      });
      if (insertError) throw insertError;
      navigation.goBack();
    } catch (publishError) {
      setError(publishError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.muted, marginVertical: 10 }}>Partagez votre séance avec vos amis.</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button title="📷 Photo entraînement" onPress={() => take(setPhoto, 'back')} style={{ flex: 1 }} />
        <Button title="🤳 Selfie" secondary onPress={() => take(setSelfie, 'front')} style={{ flex: 1 }} />
      </View>
      {photo ? (
        <View style={{ marginVertical: 12 }}>
          <Image source={{ uri: photo }} style={{ width: '100%', aspectRatio: 1, borderRadius: 16 }} />
          {selfie ? <Image source={{ uri: selfie }} style={{ position: 'absolute', right: 12, bottom: 12, width: 82, height: 82, borderRadius: 16, borderWidth: 2, borderColor: colors.text }} /> : null}
        </View>
      ) : null}
      <Field label="Légende" value={caption} onChangeText={setCaption} placeholder="Comment s’est passée votre séance ?" multiline />
      <Text style={{ color: colors.muted, marginBottom: 8 }}>Identifier des amis</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {friends.map((friend) => {
          const selected = tagged.some((row) => row.id === friend.id);
          return (
            <Text key={friend.id} onPress={() => setTagged((current) => selected ? current.filter((row) => row.id !== friend.id) : [...current, friend])}
              style={{ color: selected ? colors.text : colors.muted, backgroundColor: selected ? colors.accent : colors.card, padding: 8, borderRadius: 14 }}>
              @{friend.username}
            </Text>
          );
        })}
      </View>
      <Text style={{ color: colors.muted, marginBottom: 12 }}>♫ Till I Collapse — Eminem</Text>
      <ErrorText>{error}</ErrorText>
      <Button title={busy ? 'Publication…' : 'Publier'} onPress={publish} disabled={busy} />
    </Screen>
  );
}
