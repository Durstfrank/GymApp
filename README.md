# GymSocial

Application mobile de musculation sociale construite avec Expo, React Native et Supabase.

## Développement

```bash
npm install
npx expo start
```

Copiez `.env.example` vers `.env` et renseignez les variables Supabase. Le fichier `.env` est ignoré par Git. Les variables publiques `EXPO_PUBLIC_*` sont intégrées dans l'application cliente; n'y placez jamais une clé privée ni un mot de passe utilisateur.

## Builds EAS

Après connexion avec votre compte Expo et association du projet :

```bash
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview
```

Le profil `preview` génère un APK installable sur Android. `production` génère un AAB. L'APK ne s'installe pas sur iOS.

Avant le build cloud, ajoutez `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` aux variables d’environnement EAS du profil `preview` depuis le tableau de bord Expo. Le `.env` local n’est pas suivi par Git.

Les actions nécessitant l'accès au compte Expo (`login`, `init` et le build cloud) doivent être lancées depuis une session où vous pouvez vous authentifier. Le projet utilise le bucket Storage Supabase `media`; celui-ci et ses politiques d’accès doivent déjà exister.
