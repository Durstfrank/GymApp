import { useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, colors, ErrorText, Field, Heading, Pill, Screen } from '../components/ui';
import { supabase } from '../lib/supabase';

const objectives = ['Muscle', 'Poids', 'Force', 'Forme'];
const levels = ['Débutant', 'Intermédiaire', 'Avancé'];

export default function OnboardingScreen({ navigation }) {
  const { session, profile, reloadProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(profile?.display_name || session?.user?.user_metadata?.display_name || '');
  const [objective, setObjective] = useState(profile?.objectif || '');
  const [level, setLevel] = useState(profile?.niveau || '');
  const [gym, setGym] = useState(profile?.gym_prefere || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    setBusy(true);
    setError('');
    try {
      const username = profile?.username || session.user.user_metadata?.username || `user_${session.user.id.slice(0, 8)}`;
      const { error: saveError } = await supabase.from('profiles').upsert({
        id: session.user.id,
        username,
        display_name: displayName.trim(),
        objectif: objective,
        niveau: level,
        gym_prefere: gym.trim(),
      });
      if (saveError) throw saveError;
      await reloadProfile(session.user.id);
      navigation.navigate('OnboardingIntegrations');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.accent, marginTop: 30, marginBottom: 8 }}>ÉTAPE {step + 1} / 3</Text>
      <Heading>Bienvenue sur GymSocial</Heading>
      {step === 0 ? (
        <Field label="Comment vous appelle-t-on ?" value={displayName} onChangeText={setDisplayName} placeholder="Votre nom affiché" />
      ) : null}
      {step === 1 ? (
        <>
          <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 12 }}>Votre objectif</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
            {objectives.map((item) => <Pill key={item} active={objective === item} onPress={() => setObjective(item)}>{item}</Pill>)}
          </View>
          <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 12 }}>Votre niveau</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {levels.map((item) => <Pill key={item} active={level === item} onPress={() => setLevel(item)}>{item}</Pill>)}
          </View>
        </>
      ) : null}
      {step === 2 ? <Field label="Salle préférée" value={gym} onChangeText={setGym} placeholder="Nom de votre salle (facultatif)" /> : null}
      <ErrorText>{error}</ErrorText>
      {step < 2
        ? <Button title="Continuer" onPress={() => setStep(step + 1)} disabled={(step === 0 && !displayName.trim()) || (step === 1 && (!objective || !level))} />
        : <Button title={busy ? 'Enregistrement…' : 'Terminer'} onPress={finish} disabled={busy} />}
    </Screen>
  );
}
