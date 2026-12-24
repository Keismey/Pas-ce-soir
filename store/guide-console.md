# Pas ce soir · mise en ligne sur Google Play, pas à pas

Les libellés peuvent changer légèrement d'une version de la console à l'autre. Si un écran ne ressemble pas à ce qui est écrit, envoie une capture.

## Étape 1 · La clé de signature (une seule fois)

1. GitHub, dépôt **Pas-ce-soir** › **Settings** › **Secrets and variables** › **Actions** › **New repository secret**. Nom : `KEYSTORE_PASSWORD`. Valeur : un mot de passe généré, d'au moins 30 lettres et chiffres, à garder dans ton gestionnaire. Ne l'envoie jamais dans un message.
2. Onglet **Actions** › **Créer la clé Android (une seule fois)** › **Run workflow**.
3. Quand c'est vert, ouvre la ligne et télécharge **cle-android**, puis supprime-le tout de suite avec l'icône de corbeille à côté. Le dépôt est public : tant qu'il est là, d'autres personnes peuvent le télécharger. Le mot de passe le protège, d'où sa longueur.
4. Range `upload.jks` hors de GitHub, en deux exemplaires.
5. Ouvre `KEYSTORE_BASE64.txt`, copie tout, et crée un second secret nommé `KEYSTORE_BASE64` avec ce texte.

## Étape 2 · AdMob (peut attendre la fin des 14 jours de test)

1. https://apps.admob.com › **Applications** › **Ajouter une application** › **Android** › application pas encore publiée › nom **Pas ce soir**.
2. **Blocs d'annonces** › **Ajouter un bloc d'annonces** › **Avec récompense**. Nom : `Bonus`.
3. **Ajouter un bloc d'annonces** › **Interstitiel**. Nom : `Entre deux soirées`.
4. **Confidentialité et messages** › **Réglementations européennes** › crée un message pour **Pas ce soir** (langues : français, anglais, espagnol, allemand, portugais) avec le lien `https://keismey.github.io/confidentialite-pas-ce-soir.html` › **Publier**. Sans ce message, les pubs risquent de ne pas s'afficher en Europe.
5. Envoie trois identifiants dans le fil : celui de l'**application** (avec un `~`) et ceux des **deux blocs** (avec un `/`). Ils sont publics, ce ne sont pas des secrets.

Pendant les tests, ne clique jamais sur une vraie pub de ton appli. AdMob › **Paramètres** › **Appareils de test** permet d'ajouter ton téléphone.

## Étape 3 · Créer l'application dans la Play Console

1. https://play.google.com/console › **Toutes les applis** › **Créer une application**. Réponses dans `console.md`, « Créer l'application ».
2. **Tableau de bord** › **Configurer votre application** : remplis chaque ligne avec `console.md`, « Contenu », « Classification » et « Sécurité des données ».
3. **Fiche Play Store principale** : textes de `fr.md`, icône, image de présentation et captures de `graphismes/captures-fr/`.
4. **Gérer les traductions** : ajoute anglais, espagnol, allemand et portugais du Brésil, avec le fichier et les captures de chaque langue.

## Étape 4 · Fabriquer la version (seulement quand tu as dit « go »)

Il faut l'étape 1 terminée. Je fabrique d'abord la version **sans pub** (« sans-pub » dans le nom du fichier) : ni pub, ni Pack Patron. La version **avec pubs** se fabrique plus tard, à l'étape 6.

## Étape 5 · Test fermé, sans pub

1. **Tester et publier** › **Tests** › **Test fermé** › crée une version avec l'AAB **sans pub** et ajoute ta liste de testeurs, avec ton adresse.
2. Si ton compte développeur est un compte personnel créé après le 13 novembre 2023, Google demande **au moins 12 testeurs inscrits pendant 14 jours d'affilée** avant la production (https://support.google.com/googleplay/android-developer/answer/14151465).
3. Pendant ce temps : **Monétiser avec Play** › **Produits** › **Produits ponctuels** › crée `pack_patron` avec les textes et le prix de `console.md`, puis **Activer**. La console ne le permet qu'après l'envoi d'une première version qui contient la facturation (la version sans pub la contient, sans la montrer).
4. **Paramètres** (du compte) › **Test de licence** : ajoute ton adresse Google. Tes achats de test ne seront pas débités.
5. Après les 14 jours : **Tableau de bord** › **Demander l'accès à la production**. Garde les testeurs inscrits jusqu'à la réponse de Google.

## Étape 6 · Les pubs, puis la production

1. Accès à la production accordé et étape 2 (AdMob) terminée : je fabrique la version **avec pubs**. Envoie-la dans le **même test fermé**. Les testeurs encore inscrits la recevront aussi.
2. Installe la mise à jour et vérifie : une pub choisie, la pub entre deux soirées, l'achat, puis « Restaurer l'achat » après une réinstallation.
3. Tout est bon : passe **cette version avec pubs** en **Production**. Jamais la version sans pub.
4. Une fois le jeu en ligne : AdMob › l'application › associe-la à sa fiche Play Store. Le fichier `app-ads.txt` du studio est déjà en place.
