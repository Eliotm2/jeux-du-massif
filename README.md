# Les Jeux du Massif

Petit jeu de survie entre copains, a jouer en live (stream Discord) : une station de ski fermee, un seul retour en vallee.

- **Arene** : l'ecran partage en stream (cinematiques, carte, classement).
- **Joueur** : chacun fait ses choix en secret sur son telephone ou son PC.
- **Maitre du jeu** : facultatif, il declenche les manches et les evenements.

Le jeu tient dans un seul fichier, `index.html`. La synchronisation en direct passe par Supabase Realtime (Broadcast) : renseigner `CONFIG` (URL du projet et cle publishable) dans `index.html`.
