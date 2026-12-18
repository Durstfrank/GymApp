import { useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Button, Card, colors, ErrorText, Screen } from '../components/ui';

const integrations = [
  { key: 'strava_connecte', name: 'Strava', icon: '🟠', description: 'Synchronisez vos activités Strava.', detail: 'L’autorisation OAuth Strava nécessite les identifiants d’application du propriétaire.' },
  { key: 'montre_connectee', name: 'Health Connect', icon: '❤️', description: 'Suivi santé et données de montre.', detail: 'L’accès Health Connect dépend des autorisations Android accordées.' },
  { key: 'spotify_connectee', name: 'Spotify', icon: '🎵', description: 'Affichez votre musique d’entraînement.', detail: 'La lecture Spotify nécessite une connexion OAuth Spotify.' },
];

export default function IntegrationsScreen() {
  const { profile, session, reloadProfile } = useAuth();
  const [values, setValues] = useState({
    strava_connecte: Boolean(profile?.strava_connecte),
    montre_connectee: Boolean(profile?.montre_connectee),
    spotify_connectee: Boolean(profile?.spotify_connectee),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const toggle = async (item) => {
    const next = !values[item.key];
    setBusy(item.key);
    setError('');
    const { error: updateError } = await supabase.from('profiles')
      .update({ [item.key]: next }).eq('id', session.user.id);
    if (updateError) {
      setError(updateError.message);
      setBusy('');
      return;
    }
    setValues((current) => ({ ...current, [item.key]: next }));
    try { await reloadProfile(session.user.id); } catch (reloadError) { setError(reloadError.message); }
    setBusy('');
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.muted, marginVertical: 8 }}>Gérez les services reliés à votre profil GymSocial.</Text>
      {integrations.map((item) => (
        <Card key={item.key}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 28 }}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>{item.name}</Text>
              <Text style={{ color: colors.muted, marginTop: 4 }}>{item.description}</Text>
            </View>
          </View>
          <Text style={{ color: colors.muted, fontSize: 12, marginTop: 10 }}>{item.detail}</Text>
          <Button
            title={busy === item.key ? 'Enregistrement…' : values[item.key] ? 'Activé ✓' : 'Activer'}
            secondary={!values[item.key]}
            disabled={Boolean(busy)}
            onPress={() => toggle(item)}
          />
        </Card>
      ))}
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
