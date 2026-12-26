# GymSocial / Axia — Rapport de transfert du 26 décembre 2026

## Mandat à reprendre

Je suis François\. Continue en français le projet https://github\.com/Durstfrank/GymApp à partir du dossier infrastructure fourni dans GymSocial\-infrastructure\.zip\. Je veux gérer depuis mon iPhone une application de musculation sociale destinée à mes amis\. Je veux automatiser les tâches courantes, économiser les crédits et ne trancher que les décisions importantes\. Inspecte les fichiers et l’état réel avant de modifier quoi que ce soit\. Commence par les tests isolés\. Ne touche pas aux données en ligne et ne publie rien sans autorisation\. Signale les résultats et les limites\. Ne demande jamais de coller des secrets dans le clavardage\.

**Situation réelle** — Supabase Cloud gratuit reste la référence\. Aucune migration, aucun déploiement, aucune modification du dépôt distant\. Aucun serveur physique configuré\. Le code joint est une première version de laboratoire, à valider\. Si tu reçois uniquement ce rapport, récupère aussi le ZIP auprès de François\.

## Contexte et décisions

- PC dédié à la maison, caractéristiques inconnues\. Vidéotron 400/50 Mbit/s, Ethernet souhaité\. Vérifier CPU, RAM, SSD, état du disque, internet, alimentation et sauvegarde hors machine\. Cible Ubuntu Server 24\.04 LTS, 4 cœurs, 8 Go et SSD 500 Go si disponibles\. Aucun achat autorisé\. Sauvegarder le PC avant tout formatage\. BIOS avec reprise après panne si disponible\.
- Garder Expo et la PWA utilisables pendant les essais\. Supabase auto\-hébergé sur Docker Compose\. Tailscale pour administration privée, éventuellement Cloudflare Tunnel pour l’API des amis\. Aucun domaine ou tunnel confirmé\. Les amis ne devraient pas avoir à installer de VPN\. Pour les alertes, garder le courriel si ntfy tombe\.
- Pas de maintenance autonome par IA en place\. Utiliser systemd et les politiques Docker pour les routines\. Un seul interlocuteur pour les décisions\. Les cinq rôles envisagés &#40;coordination, application, infrastructure, sécurité, tests&#41; ne nécessitent pas cinq agents en continu\.

## Téléphone et état des services

1. Cloudflare — outils installés dans une session temporaire, profil MCP séparé, OAuth non confirmé\. Vérifier compte, double authentification et domaine\. Ne pas présumer que Codex est connecté au futur PC\.
2. Tailscale — iPhone connecté au compte, mais avertissement VPN iOS initial\. Vérifier l’autorisation VPN et laisser Exit Node à None\. Enregistrer le serveur sur le même réseau privé, tester depuis le cellulaire et restreindre SSH à l’administration\. Aucune redirection de ports sur le routeur\.
3. Healthchecks\.io — vérification « GymSocial \- Serveur », période 5 min, grâce 5 min, America/Toronto\. Signal manuel réussi vers 7 h 25\. Alerte de panne, rétablissement et pause finale non confirmés\. Vérifier Events et les notifications\. Mettre en pause pendant les préparatifs\. Vérifier si une issue de test a été créée et laisser GitHub désactivé si les incidents doivent rester privés\. Cette intégration crée des tickets, elle ne corrige rien\.
4. ntfy sur iPhone — test interne reçu\. Courriel, ntfy et GitHub apparaissaient ON avant la simulation\. Vérifier le trajet Healthchecks vers ntfy avec un test d’intégration\. L’adresse de ping et le sujet public ont figuré dans la conversation\. Avant production, créer une nouvelle vérification avec une nouvelle URL, désactiver l’ancienne et remplacer le sujet ntfy dans l’app et Healthchecks\. Préférer un canal avec contrôle d’accès\. Aucun renseignement personnel dans les alertes\. Conserver les valeurs uniquement dans un gestionnaire de secrets et sur le serveur\. Ne pas reproduire les anciennes captures\.
5. Étape en cours — préparer l’infrastructure\. Le test manuel ne mesure pas la disponibilité d’un serveur réel\.

## Dépôt inspecté

Archive GitHub HEAD au commit f4de243c75361971534d2d12b38342dc565b3b82\. Vérifier les changements depuis\. Git direct a rencontré une erreur TLS et gh était déconnecté\. Archive obtenue par HTTPS sans désactiver la validation TLS\. Intégrer le seul dossier infrastructure sur une branche de travail après comparaison\. Aucun accès GitHub en écriture utilisé\.

- src/lib/supabase\.js utilise EXPO\_PUBLIC\_SUPABASE\_URL et EXPO\_PUBLIC\_SUPABASE\_PUBLISHABLE\_KEY\. Mettre aussi à jour EAS lors de la bascule\.
- pwa/src/lib/supabase\.js utilise VITE\_SUPABASE\_URL et VITE\_SUPABASE\_PUBLISHABLE\_KEY avec repli vers le cloud\. Configurer explicitement les variables au build de \.github/workflows/deploy\-pwa\.yml et empêcher un retour silencieux au cloud\. Tester le cache du service worker et la mise à jour sur iPhone\. Vérifier le client réellement utilisé par les amis\.
- \.github/workflows/ping\-supabase\.yml maintient le cloud actif tous les cinq jours\. Ce workflow ne remplace pas le contrôle de disponibilité\. Le garder jusqu’à la fin du délai de retour arrière\.
- pwa/README\.md et pwa/supabase/migrations/ décrivent invitations, médias privés du bucket media, messages, RLS, réactions, programmes et présence\. Vérifier ce qui est réellement appliqué sur le cloud\. Les invitations initiales apparaissent dans le SQL du dépôt\. Invalider les codes publics encore utilisables avant ouverture et recréer des invitations privées\. Les programmes et données locales par appareil ne sont pas tous sauvegardés par PostgreSQL\.
- La migration 20261219155327\_axia\_public\_healthcheck\.sql crée la ligne publique id=1, lisible par anon\. Le moniteur lit uniquement cette ligne\. Vérifier Realtime sur messages et notifications\. Ne jamais intégrer service\_role dans Expo ou Vite\.

## Inventaire et mise en route en laboratoire

Utiliser une VM Ubuntu 24\.04 vierge ou le PC dédié après accord\. Décompresser, relire le code puis travailler dans infrastructure\. Aucun script ne prépare le BIOS, ne formate un disque ou n’installe Ubuntu\.

- install\.sh installe les dépendances système et Docker si absent\. Il refuse une installation existante, crée /opt/gymsocial, télécharge la distribution officielle, appelle prepare\.sh et lance Compose localement\. Il installe deux minuteries désactivées\. En cas d’échec, examiner la cause et reprendre manuellement sans effacer les données\.
- prepare\.sh vérifie le SHA\-256 de l’archive téléchargée lors de cette session &#40;empreinte de référence locale, sans signature indépendante&#41;, extrait docker, génère les clés et lie les trois ports à 127\.0\.0\.1\. Version self\-hosted/v0\.8\.7\. Vérifier les avis de sécurité avant exploitation\. Si l’empreinte change, arrêter et examiner la provenance\.
- monitor\.py et gymsocial\-monitor\.service/timer interrogent PostgREST toutes les cinq minutes et signalent un succès à Healthchecks uniquement si la ligne attendue est reçue\. HC\_URL vide désactive l’envoi\. Un test local ne détecte pas une panne du tunnel\. Avec une URL publique HTTPS, vérifier la chaîne depuis le serveur et compléter par une sonde externe indépendante\.
- backup\.sh et gymsocial\-backup\.service/timer sauvegardent à 3 h, heure du serveur, le dump PostgreSQL, les rôles, les médias, les fonctions, le fichier \.env et Compose dans Restic\. Le montage externe est obligatoire\. Contrôle du catalogue du dump et de la structure Restic\. Cohérence entre données et fichiers non garantie en cas d’écriture concurrente\. Aucun élagage automatique, aucune copie hors site, aucune preuve de restauration\. Programmer un contrôle de capacité et un signal indépendant de sauvegarde\.
- AGENTS\.md contient les consignes limitées à infrastructure\. test\_monitor\.py simule les réponses HTTP\.

### Commandes de validation et d’installation

Exécuter uniquement dans l’environnement d’essai prévu\. Le dernier appel installe des logiciels et démarre des conteneurs\.

```bash
python3 -B -m unittest
for f in *.sh; do bash -n "$f" || exit 1; done
systemd-analyze verify gymsocial-*
sudo bash install.sh
sudo docker compose --project-directory /opt/gymsocial/supabase ps
sudo ss -lntp
```

Vérifier que les ports de la pile restent locaux\. Depuis une session root privée, appliquer uniquement la migration de santé sur une base vierge, en adaptant le chemin du dépôt\. Ne pas l’appliquer automatiquement sur une restauration\.

```bash
cd /opt/gymsocial/supabase
docker compose exec -T db psql -U postgres -d postgres -v ON_ERROR_STOP=1 < /chemin/GymApp/pwa/supabase/migrations/20261219155327_axia_public_healthcheck.sql
systemctl start gymsocial-monitor.service
journalctl -u gymsocial-monitor.service -n 10
```

Après réussite, éditer /opt/gymsocial/monitor\.env localement en root &#40;mode 600&#41;\. Renseigner HC\_URL avec la nouvelle adresse UUID, conserver API\_URL locale pour commencer et utiliser uniquement la clé publiable locale\. Activer systemctl enable –now gymsocial\-monitor\.timer puis vérifier deux signaux\. Couper le timer pendant plus de dix minutes avec GitHub désactivé, vérifier la panne et le retour après redémarrage du timer\. Ne pas publier les journaux bruts\.

### Sauvegardes et reprise

Monter le disque prévu sur /mnt/gymsocial et vérifier son identité\. En root, initialiser une seule fois un dépôt neuf\. Conserver une copie indépendante de la clé dans un coffre privé avant la première sauvegarde\.

```bash
set -eu
mountpoint -q /mnt/gymsocial
export RESTIC_REPOSITORY=/mnt/gymsocial/restic RESTIC_PASSWORD_FILE=/opt/gymsocial/restic.key
test ! -e "$RESTIC_PASSWORD_FILE"
test ! -e "$RESTIC_REPOSITORY"
umask 077
openssl rand -hex 32 > "$RESTIC_PASSWORD_FILE"
restic init
systemctl start gymsocial-backup.service
restic snapshots
restic check --read-data
restic restore latest --target "$(mktemp -d)"
```

Restaurer les fichiers extraits dans une seconde VM isolée sans sortie courriel ni alertes\. Recréer la même pile, examiner les rôles existants avant toute réapplication, adapter pg\_restore aux schémas gérés par Supabase, rétablir les médias, clés et permissions correspondantes\. Vérifier comptes, volumes, accès interdits et fichiers signés\. Documenter les commandes validées et le délai de reprise\. Après essai réussi, activer systemctl enable –now gymsocial\-backup\.timer\. Vérifier systemctl list\-timers et le fuseau horaire\. Ajouter une copie chiffrée hors domicile et une politique de rétention avant la production\.

## Résultats et travaux restants

- Réussi ici — génération réelle des secrets éphémères avec les scripts officiels sur l’archive vérifiée, contrôle des trois liaisons locales dans le YAML, quatre tests unitaires simulés &#40;succès, échecs, mode local, refus HTTP distant&#41;, syntaxe Bash et vérification statique systemd\. Aucune clé générée dans le ZIP\.
- Non testé — Docker absent dans la session, installation complète, redémarrage, contrôle API réel, sauvegarde/restauration, accès distant et livraison des alertes depuis le serveur\. Les politiques unless\-stopped redémarrent les conteneurs qui quittent, sans garantie pour un processus bloqué\. Prévoir diagnostic en lecture seule, relances limitées et alertes\. Aucun tableau administrateur, déploiement automatique, mode hors ligne complet ou agent permanent ajouté\.
- Priorité suivante pour l’IA — tester en VM, corriger les erreurs, vérifier après redémarrage puis sauvegarder et restaurer\. Ne jamais lancer docker compose down \-v sur les données réelles\. Si le PC manque, commencer par la branche et les tests isolés\. Un accès authentifié en écriture sera nécessaire pour pousser\.
- Avant migration, suivre les guides officiels de restauration et de copie Storage\. Vérifier PostgreSQL, extensions, politiques, Auth, SMTP, redirections Expo et Pages, OAuth éventuel, fonctions et sessions\. Copier séparément les objets media\. Ne pas rejouer toutes les migrations sur les données restaurées\. Tester deux comptes avec droits différents, lecture et refus de médias privés, messagerie, publications, invitations, synchronisation et données locales\.
- Accès public uniquement après validation\. Filtrer les chemins nécessaires via un proxy local avant Cloudflare Tunnel, bloquer par défaut Studio, administration et PostgreSQL\. Tester HTTPS et WebSocket depuis le cellulaire\. Vérifier que le client ne pointe plus au cloud\. Au moment autorisé, geler les écritures, synchroniser le delta, comparer les données puis publier les clients mis à jour\. Garder le cloud intact et prévenir les doubles écritures des anciennes versions\. En cas de retour arrière, geler les écritures et réconcilier les nouvelles données avant de restaurer les anciens paramètres et builds\.
- Critère final — François reçoit sur son iPhone les alertes utiles, peut consulter l’état en privé et dispose d’une sauvegarde restaurable hors machine\. Aucune intervention quotidienne requise en fonctionnement normal\.

## Références

- https://supabase\.com/docs/guides/self\-hosting/docker
- https://supabase\.com/docs/guides/self\-hosting/restore\-from\-platform
- https://developers\.cloudflare\.com/cloudflare\-one/networks/connectors/cloudflare\-tunnel/
- https://tailscale\.com/docs/install/ios
- https://healthchecks\.io/docs/
- https://docs\.ntfy\.sh/
