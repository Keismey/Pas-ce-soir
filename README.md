# Pas ce soir

*Videur au Sanglier Borgne.* Trie les aventuriers à la porte, sers-les au comptoir, envoie les meilleurs en quête.
Rachète la taverne à Gustave, puis tiens-la en patron.

Jouer : https://keismey.github.io/Pas-ce-soir/ (ou depuis le hub Keismey Studio : https://keismey.github.io/)
Play in English: https://keismey.github.io/Pas-ce-soir/?lang=en

Un jeu Keismey Studio. Conception et direction : Keismey. Développé avec l'aide d'outils IA.

## Technique

- Une seule page (`index.html`), sans dépendance ni étape de build côté navigateur.
- `sw.js` : jeu jouable hors ligne. `version.json` : le jeu se met à jour seul à la publication suivante.
- Polices Alegreya, Pirata One et Grenze Gotisch (chiffres des titres) hébergées dans `fonts/` (licence SIL OFL, voir `fonts/OFL-*.txt`) : aucune requête vers un service de polices externe.
- Sauvegarde dans le navigateur (`localStorage`, clé `pas-ce-soir-v1`).
- Cinq langues : `?lang=fr`, `en`, `es`, `de` ou `pt` (le choix est retenu), sinon la langue du navigateur.
- `lang/` : espagnol, allemand et portugais du Brésil, en dictionnaires « texte anglais → traduction » ; `node outils/langues.js` liste ce qui manque après un changement de texte.
- Musique : 14 airs en boucle, regroupés par moment de jeu (titre, entre deux soirées, porte, salle, soirées spéciales, mode patron).
- Tests de la logique : ouvrir `index.html?test=1`. Panneau de debug : `index.html?debug=1`.
- Soirée en cours gardée à part (clé `pas-ce-soir-nuit`) et reprise par « Continuer » ; elle ne vaut plus si la sauvegarde principale a changé.

## Mettre à jour le jeu

1. Modifier le jeu et ajouter une entrée en tête de `PN` (notes de mise à jour, dans `index.html`) : son numéro est celui du jeu et de l'appli.
2. `node outils/publier.js` : nouvel identifiant de version (`index.html`, `sw.js`, `version.json`).
3. Fusionner dans `main` : GitHub Pages publie le site.

## Appli Android

- `js/boutique.js` : pubs et Pack Patron, dans l'appli seulement. Tous les réglages (rythme des pubs, bonus, prix affiché par défaut) sont en haut du fichier ; les identifiants AdMob et Play vont dans `android-app/ids.json`. Essai sans téléphone : `?debug=1` en local, pubs et achat simulés.
- `outils/portraits/` : `fabriquer.py` prépare ce que les clients portent (`img/porte_*.webp`) ; `capuches.py` fabrique, pour chaque visage, la version encapuchonnée et les joues rougies (`img/capuche_*`, `img/ivre_*`).
- `outils/matieres.py` : parchemin peint des cartes (`img/ui_parchemin.webp`) ; `outils/humeurs/sceaux.py` : sceaux de cire des humeurs et des deux boutons de la porte (`img/ui_non.webp`, `img/ui_oui.webp`). `img/ui_bois.webp` vient du comptoir peint sur le décor de la salle.
- `store/` : fiche Google Play, réponses et guide de la console ; `node outils/captures.js` refait les captures.
- `outils/appli.js` fabrique la version appli (sans hub, sans service worker, sans mesure d'audience), `android-app/` contient le reste.
- Actions › « Appli Android » : l'AAB signé pour Google Play si les secrets `KEYSTORE_BASE64` et `KEYSTORE_PASSWORD` existent, sinon un APK de test. Chaque pull request donne aussi un APK de test.
- Actions › « Créer la clé Android » : à lancer une seule fois, après avoir créé le secret `KEYSTORE_PASSWORD`.
