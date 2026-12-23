# Pas ce soir · réponses pour la Play Console

À recopier section par section. L'ordre des étapes est dans `guide-console.md`.

## Créer l'application

| Champ | Réponse |
|---|---|
| Nom de l'appli | Pas ce soir |
| Langue par défaut | Français (France) – fr-FR |
| Application ou jeu | Jeu |
| Gratuite ou payante | Gratuite |
| Nom du package (vient de l'AAB) | com.keismey.pascesoir |

## Fiche de l'application

| Champ | Réponse |
|---|---|
| Traductions | en-US (`en.md`), es-ES (`es.md`), de-DE (`de.md`), pt-BR (`pt-BR.md`) |
| Catégorie | Simulation |
| Tags | à choisir dans la liste de la Console, 5 au maximum : Simulation, Gestion, Fantasy, Solo, Hors ligne (ou les plus proches) |
| E-mail de contact | l'adresse du studio, la même que pour les autres jeux |
| Site web | https://keismey.github.io/ |

## Contenu de l'application

| Question | Réponse |
|---|---|
| Règles de confidentialité | https://keismey.github.io/confidentialite-pas-ce-soir.html |
| Annonces | **Oui, l'appli contient des annonces** |
| Informations de connexion | Toutes les fonctionnalités sont disponibles sans accès spécial : pas de compte, tout le jeu est gratuit |
| Public cible | 13-15, 16-17, 18 ans et plus. **Ne pas cocher les moins de 13 ans** : le jeu contient des pubs et de l'alcool, et entrerait dans le programme Familles |
| L'appli peut-elle attirer les enfants ? | Non (taverne, alcool, bagarres, gestion) |
| Identifiant publicitaire | **Oui**. Utilisations : Publicité ou marketing, Analyse, Prévention des fraudes, sécurité et conformité |
| Appli d'actualités, gouvernementale, santé, finances, VPN | Non |

## Classification du contenu (questionnaire IARC)

| Question | Réponse |
|---|---|
| Catégorie | Jeu |
| Violence | Oui, légère et fantastique. Des bagarres de taverne et des quêtes sont **racontées en une phrase**, sans combat à l'écran, sans sang |
| Peur / horreur | Non |
| Sexualité, nudité | Non |
| Langage grossier | Non |
| Drogues, alcool, tabac | **Oui, alcool** : on sert de la bière, du vin, du rhum et de l'hydromel à des personnages adultes. Trop servir a de mauvaises conséquences (ivresse, bagarre). Ni drogue ni tabac |
| Jeux d'argent (réels ou simulés) | Non. Pas de coffre ni de loterie payante |
| Les utilisateurs peuvent-ils communiquer ou partager du contenu ? | Non |
| Partage de la position | Non |
| Achats numériques | **Oui** (Pack Patron) |
| Navigateur web ou accès Internet sans restriction | Non |

La note exacte est décidée par le questionnaire. À cause de l'alcool, attends-toi à une classification pour adolescents plutôt qu'à « tout public ».

## Sécurité des données

| Question | Réponse |
|---|---|
| L'appli collecte-t-elle ou partage-t-elle des types de données requis ? | **Oui** (à cause d'AdMob ; le jeu lui-même n'envoie rien) |
| Données chiffrées en transit ? | **Oui** |
| Les utilisateurs peuvent-ils demander la suppression de leurs données ? | **Non** : le studio n'en détient aucune |

À déclarer **collectées et partagées**, traitement éphémère **Non**, collecte **Obligatoire** :

| Type de données | Finalités |
|---|---|
| Position › Position approximative (adresse IP) | Publicité ou marketing, Analyse, Prévention des fraudes |
| Activité dans les applis › Interactions avec l'appli | Publicité ou marketing, Analyse, Prévention des fraudes |
| Infos et performances de l'appli › Journaux de plantage | Publicité ou marketing, Analyse, Prévention des fraudes |
| Infos et performances de l'appli › Diagnostics | Publicité ou marketing, Analyse, Prévention des fraudes |
| Identifiants de l'appareil ou autres | Publicité ou marketing, Analyse, Prévention des fraudes |

À ne pas déclarer : nom, e-mail, contacts, photos, fichiers, position précise, messages. L'achat est traité par Google Play, pas par le jeu.

Source vérifiée le 23 décembre 2026 : https://developers.google.com/admob/android/privacy/play-data-disclosure (les journaux de plantage y figurent).

## Achat intégré

| Champ | Valeur |
|---|---|
| ID du produit | `pack_patron` (**exactement**, il ne se change plus) |
| Type | produit ponctuel, non consommable |
| Prix | 2,99 € |

| Langue | Nom | Description |
|---|---|---|
| fr-FR | Pack Patron | Plus de pubs, pourboires doublés, seconde chance et décor exclusif. |
| en-US | Owner Pack | No more ads, doubled tips, a second chance and an exclusive decor. |
| es-ES | Pack del Dueño | Sin anuncios, propinas dobladas, otra oportunidad y decoración exclusiva. |
| de-DE | Wirt-Paket | Keine Werbung, doppeltes Trinkgeld, zweite Chance und exklusive Deko. |
| pt-BR | Pacote do Dono | Sem anúncios, gorjetas dobradas, outra chance e decoração exclusiva. |

## Autorisations de l'appli

| Autorisation | Pourquoi |
|---|---|
| INTERNET, ACCESS_NETWORK_STATE | pubs, achat, mise à jour (le jeu se joue hors ligne) |
| AD_ID | identifiant publicitaire (AdMob) |
| BILLING | Pack Patron |
| VIBRATE | vibrations du jeu, réglables dans les Options |
