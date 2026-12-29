import { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import * as Contacts from 'expo-contacts';
import { Avatar, Button, Card, colors, ErrorText, Heading, Loading, Screen } from '../components/ui';
import { useSocial } from '../context/SocialContext';
import { supabase } from '../lib/supabase';

export default function ContactsScreen() {
  const { myFollows, toggleFollow } = useSocial();
  const [deviceContacts, setDeviceContacts] = useState([]);
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [matches, setMatches] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busyUserId, setBusyUserId] = useState('');

  const visibleContacts = useMemo(() => deviceContacts.filter((contact) => contact.email), [deviceContacts]);

  const loadContacts = async () => {
    setLoading(true);
    setError('');
    try {
      let permission = await Contacts.getPermissionsAsync();
      if (!permission.granted) permission = await Contacts.requestPermissionsAsync();
      if (!permission.granted) throw new Error('Autorisez l’accès aux contacts pour les retrouver sur GymSocial.');

      const { data, error: contactsError } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.Emails],
        pageSize: 500,
      });
      if (contactsError) throw contactsError;
      const unique = new Map();
      for (const contact of data || []) {
        for (const entry of contact.emails || []) {
          const email = entry.email?.trim().toLowerCase();
          if (email && email.includes('@') && !unique.has(email)) {
            unique.set(email, { id: contact.id, name: contact.name || email, email });
          }
        }
      }
      const contacts = [...unique.values()].slice(0, 250);
      setDeviceContacts(contacts);
      setSelectedEmails(new Set());
      setMatches([]);
      setLoaded(true);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleEmail = (email) => {
    setSelectedEmails((current) => {
      const next = new Set(current);
      if (next.has(email)) next.delete(email);
      else next.add(email);
      return next;
    });
  };

  const findMembers = async () => {
    if (!selectedEmails.size) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: lookupError } = await supabase.rpc('find_contact_members', {
        p_emails: [...selectedEmails],
      });
      if (lookupError) throw lookupError;
      setMatches(data || []);
    } catch (lookupError) {
      setError(lookupError.message);
    } finally {
      setLoading(false);
    }
  };

  const follow = async (member) => {
    setBusyUserId(member.id);
    setError('');
    try {
      await toggleFollow(member.id);
    } catch (followError) {
      setError(followError.message);
    } finally {
      setBusyUserId('');
    }
  };

  const allSelected = visibleContacts.length > 0 && selectedEmails.size === visibleContacts.length;

  return (
    <Screen scroll>
      <Heading>Retrouver mes contacts</Heading>
      <Text style={{ color: colors.muted, lineHeight: 20, marginBottom: 14 }}>
        Choisissez les adresses e-mail à comparer. Elles servent uniquement à trouver les membres qui ont activé la découverte par contacts; elles ne sont pas conservées. Les contacts sans e-mail ne peuvent pas encore être recherchés.
      </Text>
      <Button
        title={loading ? 'Chargement…' : loaded ? 'Actualiser mes contacts' : 'Choisir dans mes contacts'}
        onPress={loadContacts}
        disabled={loading}
      />
      {visibleContacts.length ? (
        <>
          <Pressable
            onPress={() => setSelectedEmails(allSelected ? new Set() : new Set(visibleContacts.map((contact) => contact.email)))}
            style={{ paddingVertical: 10 }}
          >
            <Text style={{ color: colors.accent, fontWeight: '700' }}>
              {allSelected ? 'Tout désélectionner' : 'Sélectionner toutes les adresses e-mail'}
            </Text>
          </Pressable>
          {visibleContacts.map((contact) => {
            const selected = selectedEmails.has(contact.email);
            return (
              <Pressable key={contact.email} onPress={() => toggleEmail(contact.email)}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 }}>
                  <View style={{
                    width: 22,
                    height: 22,
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: selected ? colors.accent : colors.muted,
                    backgroundColor: selected ? colors.accent : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {selected ? <Text style={{ color: colors.text, fontSize: 14 }}>✓</Text> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700' }}>{contact.name}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>{contact.email}</Text>
                  </View>
                </Card>
              </Pressable>
            );
          })}
          <Button
            title={loading ? 'Recherche…' : `Trouver des membres (${selectedEmails.size})`}
            onPress={findMembers}
            disabled={loading || !selectedEmails.size}
          />
        </>
      ) : loaded ? (
        <Text style={{ color: colors.muted, marginVertical: 18 }}>Aucune adresse e-mail trouvée dans vos contacts.</Text>
      ) : null}
      {loading ? <Loading /> : null}
      {matches.length ? (
        <>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginVertical: 12 }}>
            Membres trouvés
          </Text>
          {matches.map((member) => (
            <Card key={member.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar uri={member.avatar_url} name={member.display_name || member.username} size={42} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700' }}>{member.display_name || member.username}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>@{member.username}</Text>
              </View>
              <Button
                title={busyUserId === member.id ? '…' : myFollows.has(member.id) ? 'Ajouté ✓' : 'Ajouter'}
                secondary={myFollows.has(member.id)}
                disabled={Boolean(busyUserId) || myFollows.has(member.id)}
                onPress={() => follow(member)}
                style={{ minWidth: 92 }}
              />
            </Card>
          ))}
        </>
      ) : null}
      {error ? <ErrorText>{error}</ErrorText> : null}
    </Screen>
  );
}
