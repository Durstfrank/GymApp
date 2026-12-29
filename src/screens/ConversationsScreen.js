import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Avatar, Card, colors, ErrorText, Icon, Loading, MediaImage, Screen } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { captureImage, uploadImage } from '../lib/imageHelpers';
import { supabase } from '../lib/supabase';

const messagePreview = (message) => message.body || (message.image_url ? 'Photo + selfie' : 'Photo');

export default function ConversationsScreen() {
  const navigation = useNavigation();
  const { session } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const userId = session.user.id;
    const { data: messages, error: messageError } = await supabase.from('messages')
      .select('id,sender_id,recipient_id,body,image_url,selfie_url,created_at,read_at')
      .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(500);
    if (messageError) throw messageError;

    const latestByPartner = new Map();
    for (const message of messages || []) {
      const partnerId = message.sender_id === userId ? message.recipient_id : message.sender_id;
      const existing = latestByPartner.get(partnerId) || { message, unread: 0 };
      if (message.recipient_id === userId && !message.read_at) existing.unread += 1;
      latestByPartner.set(partnerId, existing);
    }

    const partnerIds = [...latestByPartner.keys()];
    if (!partnerIds.length) {
      setConversations([]);
      setError('');
      return;
    }
    const { data: profiles, error: profileError } = await supabase.from('profiles')
      .select('id,display_name,username,avatar_url').in('id', partnerIds);
    if (profileError) throw profileError;
    const profileById = new Map((profiles || []).map((profile) => [profile.id, profile]));
    setConversations(partnerIds.map((id) => ({
      partner: profileById.get(id) || { id, display_name: 'Membre' },
      ...latestByPartner.get(id),
    })));
    setError('');
  }, [session.user.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <Screen>
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.partner.id}
        ListHeaderComponent={<Text style={{ color: colors.muted, marginBottom: 14 }}>Vos échanges privés</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('ConversationThread', { recipient: item.partner })}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar uri={item.partner.avatar_url} name={item.partner.display_name || item.partner.username} size={48} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
                  {item.partner.display_name || item.partner.username || 'Membre'}
                </Text>
                <Text numberOfLines={1} style={{ color: colors.muted, marginTop: 4 }}>{messagePreview(item.message)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={{ color: colors.muted, fontSize: 11 }}>
                  {new Date(item.message.created_at).toLocaleDateString('fr-FR')}
                </Text>
                {item.unread ? (
                  <View style={{ minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent }}>
                    <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>{item.unread}</Text>
                  </View>
                ) : null}
              </View>
            </Card>
          </Pressable>
        )}
        ListEmptyComponent={loading ? <Loading label="Chargement des conversations…" /> : (
          <View style={{ alignItems: 'center', paddingVertical: 48 }}>
            <Icon name="chatbubbles-outline" color={colors.muted} size={38} />
            <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 12 }}>
              {error ? 'Impossible de charger les messages.' : 'Aucune conversation pour le moment. Recherchez un membre depuis l’accueil pour lui écrire.'}
            </Text>
          </View>
        )}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </Screen>
  );
}

export function ConversationThreadScreen({ route }) {
  const { recipient } = route.params;
  const { session } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const userId = session.user.id;
    const { data, error: messageError } = await supabase.from('messages')
      .select('id,sender_id,recipient_id,body,image_url,selfie_url,created_at,read_at')
      .or(`and(sender_id.eq.${userId},recipient_id.eq.${recipient.id}),and(sender_id.eq.${recipient.id},recipient_id.eq.${userId})`)
      .order('created_at', { ascending: false })
      .limit(200);
    if (messageError) throw messageError;
    setMessages(data || []);

    const { error: readError } = await supabase.from('messages').update({ read_at: new Date().toISOString() })
      .eq('sender_id', recipient.id).eq('recipient_id', userId).is('read_at', null);
    if (readError) throw readError;
    setError('');
  }, [recipient.id, session.user.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const capturePair = async () => {
    setError('');
    try {
      const backPhoto = await captureImage('back');
      if (!backPhoto) return;
      const frontSelfie = await captureImage('front');
      if (!frontSelfie) return;
      setPhoto(backPhoto);
      setSelfie(frontSelfie);
    } catch (captureError) {
      setError(captureError.message);
    }
  };

  const send = async () => {
    const body = text.trim();
    if (!body && !photo) return;
    setBusy(true);
    setError('');
    try {
      const imageUrl = photo ? await uploadImage(photo, 'messages', session.user.id) : null;
      const selfieUrl = selfie ? await uploadImage(selfie, 'messages', session.user.id) : null;
      const { error: sendError } = await supabase.from('messages').insert({
        sender_id: session.user.id,
        recipient_id: recipient.id,
        body,
        image_url: imageUrl,
        selfie_url: selfieUrl,
      });
      if (sendError) throw sendError;
      setText('');
      setPhoto(null);
      setSelfie(null);
      await load();
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {loading ? <Loading label="Chargement des messages…" /> : (
          <FlatList
            inverted
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 12 }}
            renderItem={({ item }) => {
              const own = item.sender_id === session.user.id;
              return (
                <View style={{ alignSelf: own ? 'flex-end' : 'flex-start', maxWidth: '84%', marginVertical: 5 }}>
                  <View style={{ borderRadius: 16, padding: 10, backgroundColor: own ? '#1D4F91' : colors.card, borderWidth: 1, borderColor: colors.border }}>
                    {item.image_url ? (
                      <View style={{ position: 'relative' }}>
                        <MediaImage uri={item.image_url} style={{ width: 220, height: 220, borderRadius: 10 }} />
                        {item.selfie_url ? <MediaImage uri={item.selfie_url} style={{ position: 'absolute', right: 7, bottom: 7, width: 68, height: 68, borderRadius: 12, borderWidth: 2, borderColor: colors.text }} /> : null}
                      </View>
                    ) : null}
                    {item.body ? <Text style={{ color: colors.text, lineHeight: 21, marginTop: item.image_url ? 8 : 0 }}>{item.body}</Text> : null}
                  </View>
                  <Text style={{ color: colors.muted, fontSize: 10, marginTop: 3, textAlign: own ? 'right' : 'left' }}>
                    {new Date(item.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              );
            }}
            ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', marginVertical: 24 }}>Démarrez votre conversation.</Text>}
          />
        )}
        {error ? <ErrorText>{error}</ErrorText> : null}
        {photo ? (
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Image source={{ uri: photo }} style={{ width: 58, height: 58, borderRadius: 10 }} />
            {selfie ? <Image source={{ uri: selfie }} style={{ width: 58, height: 58, borderRadius: 10 }} /> : null}
            <Text style={{ color: colors.muted, alignSelf: 'center' }}>Photo arrière + selfie prêts à envoyer</Text>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Prendre une photo et un selfie" onPress={capturePair} disabled={busy}>
            <Icon name="camera-outline" color={colors.accent} size={25} />
          </Pressable>
          <TextInput
            accessibilityLabel="Votre message"
            value={text}
            onChangeText={setText}
            placeholder="Écrire un message…"
            placeholderTextColor={colors.muted}
            multiline
            style={{ flex: 1, maxHeight: 100, minHeight: 44, color: colors.text, backgroundColor: colors.card, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 }}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Envoyer" onPress={send} disabled={busy || (!text.trim() && !photo)}>
            <Icon name="send" color={busy || (!text.trim() && !photo) ? colors.muted : colors.accent} size={23} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
