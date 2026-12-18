import { useState } from 'react';
import { Image, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { pickImage, uploadImage } from '../lib/imageHelpers';
import { Button, colors, ErrorText, Screen } from '../components/ui';

export default function CreateStoryScreen({ navigation }) {
  const { session } = useAuth();
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const choose = async () => {
    setError('');
    try { setPhoto(await pickImage()); } catch (pickError) { setError(pickError.message); }
  };

  const publish = async () => {
    if (!photo) {
      setError('Choisissez une photo pour votre story.');
      return;
    }
    setBusy(true);
    try {
      const mediaUrl = await uploadImage(photo, 'stories', session.user.id);
      const { error: insertError } = await supabase.from('stories').insert({
        user_id: session.user.id,
        media_url: mediaUrl,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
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
      <Text style={{ color: colors.muted, marginVertical: 12 }}>Votre story disparaît après 24 heures.</Text>
      <Button title="Choisir une photo" onPress={choose} />
      {photo ? <Image source={{ uri: photo }} style={{ width: '100%', aspectRatio: 1, borderRadius: 16, marginVertical: 12 }} /> : null}
      <ErrorText>{error}</ErrorText>
      <Button title={busy ? 'Publication…' : 'Partager la story'} onPress={publish} disabled={busy} />
    </Screen>
  );
}
