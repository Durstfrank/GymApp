# Configuration Supabase pour la réinitialisation de mot de passe

## Configuration requise

Après le déploiement du code de réinitialisation de mot de passe, vous devez configurer Supabase pour envoyer les emails de réinitialisation.

### 1. URL de redirection

Dans le **Dashboard Supabase** → **Authentication** → **URL Configuration** :

Ajoutez l'URL de redirection pour le reset-password :
```
https://durstfrank.github.io/GymApp/reset-password
```

(Remplacez `durstfrank.github.io` et `/GymApp` par votre URL de déploiement si différente)

### 2. Email Template (optionnel mais recommandé)

Dans le **Dashboard Supabase** → **Email Templates** :

Le template par défaut convient, mais vous pouvez le personnaliser si souhaité.

L'URL du lien de réinitialisation sera automatiquement construite avec :
- Base : `https://durstfrank.github.io/GymApp/reset-password`
- Token du lien ajouté au hash (`#access_token=...&type=recovery`)

### 3. Configuration SMTP (si email intégré ne suffit pas)

Si vous souhaitez utiliser votre propre service SMTP :

**Projet Settings** → **Email** :
- Configurez votre SMTP provider
- Ou utilisez le service de test/développement de Supabase

### 4. Vérification du fonctionnement

Pour tester le flux :

1. Allez à `/forgot-password`
2. Entrez une adresse e-mail valide
3. Supabase enverra un email avec un lien de réinitialisation
4. Le lien redirigera vers `/reset-password` avec le token
5. L'écran de réinitialisation validera le token et permettra de changer le mot de passe

## Code côté client

Le code est déjà implémenté dans `pwa/src/App.jsx` :

- **ForgotPasswordScreen** (route `/forgot-password`) : 
  - Collect l'email
  - Appelle `supabase.auth.resetPasswordForEmail(email, { redirectTo: ... })`
  - Affiche un message de confirmation

- **ResetPasswordScreen** (route `/reset-password`) :
  - Vérifie la session (token du lien reset-password)
  - Affiche le formulaire de nouveau mot de passe
  - Appelle `supabase.auth.updateUser({ password })`
  - Redirige vers l'accueil après succès

## Points importants

✅ La redirection utilise `import.meta.env.BASE_URL` pour fonctionner correctement sur GitHub Pages
✅ Les deux screens gèrent les erreurs de session invalide/expirée
✅ Les email validation est effectuée côté client avant envoi
✅ Le mot de passe minimum est de 6 caractères (peut être augmenté si souhaité)
