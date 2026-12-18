import { useState } from 'react';
import { Text, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { Button, Card, colors, ErrorText, Screen } from '../components/ui';
import { supabase } from '../lib/supabase';

export default function OnboardingIntegrationsScreen({ navigation }) {
  const { session, profile, reloadProfile } = useAuth();
  const [strava, setStrava] = useState(Boolean(profile?.strava_connecte));
  const [health, setHealth] = useState(Boolean(profile?.montre_connectee));
  const [spotify, setSpotify] = useState(Boolean(profile?.spotify_connectee));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setError('');
    const { error: updateError } = await supabase.from('profiles').update({
      strava_connecte: strava,
      montre_connectee: health,
      spotify_connectee: spotify,
    }).eq('id', session.user.id);
    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }
    try {
      await reloadProfile(session.user.id);
      navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'MainTabs' }] }));
    } catch (reloadError) {
      setError(reloadError.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = (title, state, setState, description) => (
    <Card key={title}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 17 }}>{title}</Text>
          <Text style={{ color: colors.muted, marginTop: 5 }}>{description}</Text>
        </View>
        <Text onPress={() => setState(!state)} style={{ color: state ? colors.accent : colors.muted, fontSize: 24 }}>
          {state ? '●' : '○'}
        </Text>
      </View>
    </Card>
  );

  return (
    <Screen scroll>
      <Text style={{ color: colors.accent, marginTop: 26, marginBottom: 8 }}>DERNIÈRE ÉTAPE</Text>
      <Text style={{ color: colors.text, fontSize: 25, fontWeight: '800', marginBottom: 18 }}>Connectez vos habitudes</Text>
      {toggle('Strava', strava, setStrava, 'Associez vos activités Strava à votre profil.')}
      {toggle('Health Connect', health, setHealth, 'Indiquez si vous utilisez une montre ou un suivi santé.')}
      {toggle('Spotify', spotify, setSpotify, 'Affichez votre musique d’entraînement.')}
      <ErrorText>{error}</ErrorText>
      <Button title={busy ? 'Enregistrement…' : 'Accéder à GymSocial'} onPress={save} disabled={busy} />
    </Screen>
  );
}
