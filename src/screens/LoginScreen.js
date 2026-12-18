import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, colors, ErrorText, Field, Heading, Screen } from '../components/ui';

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (signup) {
        const data = await signUp({ email: email.trim(), password, displayName: displayName.trim(), username: username.trim() });
        if (!data.session) setNotice('Vérifiez votre boîte mail pour confirmer votre compte.');
      } else {
        await signIn(email.trim(), password);
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll style={{ justifyContent: 'center', paddingTop: 40 }}>
      <View style={{ alignItems: 'center', marginBottom: 36 }}>
        <Text style={{ color: colors.text, fontSize: 36, fontWeight: '900' }}>
          Gym<Text style={{ color: colors.accent }}>Social</Text>
        </Text>
        <Text style={{ color: colors.muted, marginTop: 8 }}>L’entraînement est meilleur ensemble.</Text>
      </View>
      <Heading>{signup ? 'Créer un compte' : 'Bienvenue'}</Heading>
      {signup ? (
        <>
          <Field label="Nom affiché" value={displayName} onChangeText={setDisplayName} placeholder="François" />
          <Field label="Nom d’utilisateur" value={username} onChangeText={setUsername} placeholder="francois" autoCapitalize="none" />
        </>
      ) : null}
      <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="vous@exemple.com" keyboardType="email-address" autoCapitalize="none" />
      <Field label="Mot de passe" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
      <ErrorText>{error}</ErrorText>
      {notice ? <Text style={{ color: colors.green, marginVertical: 8 }}>{notice}</Text> : null}
      <Button title={busy ? 'Un instant…' : signup ? 'Créer mon compte' : 'Se connecter'} onPress={submit} disabled={busy || !email || !password || (signup && (!displayName || !username))} />
      <Pressable onPress={() => { setSignup(!signup); setError(''); setNotice(''); }} style={{ padding: 14, alignItems: 'center' }}>
        <Text style={{ color: colors.muted }}>{signup ? 'Déjà inscrit ? ' : 'Nouveau sur GymSocial ? '}
          <Text style={{ color: colors.accent, fontWeight: '700' }}>{signup ? 'Se connecter' : 'Créer un compte'}</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}
