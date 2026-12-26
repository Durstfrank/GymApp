# GymSocial
Lire RELAIS-GymSocial.md avant intervention. Communiquer en français avec François.
Ne jamais envoyer de secret, URL de ping ou sujet ntfy dans le dépôt, les traces ou une issue.
Tester hors production. Vérifier les modifications locales. Ne jamais supprimer les volumes ou remplacer le cloud sans restauration validée et accord de bascule.
Avant livraison, lancer python3 -B -m unittest, bash -n sur chaque script et systemd-analyze verify gymsocial-* depuis ce dossier. Documenter chaque test réellement fait et chaque limite.
