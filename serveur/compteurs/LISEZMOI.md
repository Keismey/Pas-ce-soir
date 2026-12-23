# Compteurs anonymes de Pas ce soir

Ils répondent à une question : à quelle soirée les joueurs s'arrêtent-ils ? L'appli envoie une étape une seule fois par
installation (`soiree_1`, `soiree_5`, `renvoi`, `rachat`, `etoile_3`…) avec la version du jeu. Le serveur ne garde qu'un total par
jour, par version et par étape : ni identifiant, ni adresse, ni appareil. Le joueur peut couper l'envoi dans Options, Partie et aide.

**Éteint par défaut** : tant que `compteurs` est vide dans `android-app/ids.json`, rien n'est envoyé et l'option n'apparaît pas.

## Mise en place (une fois, avant de publier)

1. Cloudflare → Storage & Databases → D1 → Create, nom `pcs-compteurs`. Onglet Console, exécuter :
   `CREATE TABLE compteurs (jour TEXT, version TEXT, etape TEXT, n INTEGER NOT NULL, PRIMARY KEY (jour, version, etape));`
2. Workers & Pages → Create → Worker, nom `pcs-compteurs` → Deploy, puis Edit code : coller `worker.js` → Deploy.
3. Le Worker → Settings → Bindings → Add → D1 database : variable `DB`, base `pcs-compteurs`.
4. Mettre l'adresse du Worker dans `android-app/ids.json`, champ `compteurs`.
5. Compléter la page de confidentialité et la section « Sécurité des données » de la Play Console (interactions avec l'appli, non liées à l'utilisateur).

Lire les totaux : ouvrir l'adresse du Worker dans un navigateur.
