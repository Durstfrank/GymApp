import { ActivityIndicator, Image, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { isStoredMedia, MEDIA_URL_REFRESH_MS, resolveMediaUrl } from '../lib/mediaStorage';

export const colors = {
  background: '#0d0d0f',
  card: '#151518',
  accent: '#ff4d2e',
  text: '#ffffff',
  muted: '#888888',
  border: '#29292e',
  green: '#4caf50',
};

export function Screen({ children, scroll, style }) {
  const Container = scroll ? require('react-native').ScrollView : View;
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <Container style={[styles.screen, style]} contentContainerStyle={scroll ? styles.scrollContent : undefined}>
        {children}
      </Container>
    </SafeAreaView>
  );
}

export function Heading({ children, style }) {
  return <Text style={[styles.heading, style]}>{children}</Text>;
}

export function Label({ children, style }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, multiline, autoCapitalize }) {
  return (
    <View style={styles.fieldWrap}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={autoCapitalize || 'sentences'}
        style={[styles.field, multiline && styles.multiline]}
      />
    </View>
  );
}

export function Button({ title, onPress, secondary, disabled, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondaryButton,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
function useMediaUri(uri) {
  const [media, setMedia] = useState({ source: null, uri: '', error: '' });
  useEffect(() => {
    let active = true;
    let refreshTimer;
    const resolve = async () => {
      try {
        const signedUri = await resolveMediaUrl(uri);
        if (!active) return;
        setMedia({ source: uri, uri: signedUri, error: '' });
        if (isStoredMedia(uri)) refreshTimer = setTimeout(resolve, MEDIA_URL_REFRESH_MS);
      } catch (error) {
        if (active) setMedia({ source: uri, uri: '', error: error.message || 'Média indisponible.' });
      }
    };
    resolve();
    return () => {
      active = false;
      clearTimeout(refreshTimer);
    };
  }, [uri]);
  return media.source === uri ? media : { uri: '', error: '' };
}

export function MediaImage({ uri, style, resizeMode = 'cover' }) {
  const { uri: resolvedUri, error } = useMediaUri(uri);
  const [failedUri, setFailedUri] = useState(null);
  const imageError = Boolean(resolvedUri) && failedUri === resolvedUri;
  if (!uri) return null;
  if (error || imageError) {
    return (
      <View accessibilityLabel={`Média indisponible${error ? ` : ${error}` : ''}`} style={[style, styles.mediaFallback]}>
        <Text style={styles.mediaFallbackText}>Média indisponible</Text>
      </View>
    );
  }
  if (!resolvedUri) return <View style={[style, { backgroundColor: colors.card }]} />;
  return <Image source={{ uri: resolvedUri }} style={style} resizeMode={resizeMode} onError={() => setFailedUri(resolvedUri)} />;
}


export function Avatar({ uri, name, size = 42 }) {
  const { uri: resolvedUri } = useMediaUri(uri);
  const [failedUri, setFailedUri] = useState(null);
  const imageError = Boolean(resolvedUri) && failedUri === resolvedUri;
  if (resolvedUri && !imageError) {
    return <Image source={{ uri: resolvedUri }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.border }} onError={() => setFailedUri(resolvedUri)} />;
  }
  return (
    <View style={[styles.avatarFallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={{ color: colors.text, fontWeight: '700' }}>{(name || '?').slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}

export function ErrorText({ children }) {
  return children ? <Text accessibilityRole="alert" style={styles.error}>{children}</Text> : null;
}

export function Loading({ label = 'Chargement…' }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.accent} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function Pill({ children, active, onPress }) {
  const content = <Text style={[styles.pillText, active && styles.activePillText]}>{children}</Text>;
  return onPress
    ? <Pressable onPress={onPress} style={[styles.pill, active && styles.activePill]}>{content}</Pressable>
    : <View style={[styles.pill, active && styles.activePill]}>{content}</View>;
}

export const formatCount = (value = 0) => {
  const number = Number(value) || 0;
  return number >= 1000 ? `${(number / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(number);
};

export const formatRelative = (value) => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return 'à l’instant';
  if (seconds < 3600) return `il y a ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `il y a ${Math.floor(seconds / 3600)} h`;
  return `il y a ${Math.floor(seconds / 86400)} j`;
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1, paddingHorizontal: 16, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 36 },
  heading: { color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: 16 },
  label: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { color: colors.muted, fontSize: 13, marginBottom: 7 },
  field: { minHeight: 48, borderRadius: 12, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  multiline: { minHeight: 90, paddingTop: 12, textAlignVertical: 'top' },
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.accent, paddingHorizontal: 16, marginVertical: 5 },
  buttonText: { color: colors.text, fontWeight: '800', fontSize: 15 },
  secondaryButton: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  secondaryText: { color: colors.text },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.75 },
  mediaFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  mediaFallbackText: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  avatarFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent },
  error: { color: '#ff7665', marginVertical: 8, lineHeight: 20 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  muted: { color: colors.muted },
  pill: { paddingVertical: 8, paddingHorizontal: 13, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  activePill: { backgroundColor: colors.accent, borderColor: colors.accent },
  pillText: { color: colors.muted, fontWeight: '600' },
  activePillText: { color: colors.text },
});
