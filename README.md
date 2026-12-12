# Les Jeux

Jeu de survie entre copains, a jouer en direct (stream Discord). Deux univers au choix : **Les Jeux du Massif** (station de ski) ou **Les Hunger Games** (arene classique).

## Deroulement (30 a 45 min)
1. **Moisson** : chaque tribut recoit une station/un district et une fiche aleatoire (force, agilite, endurance, discretion, charisme).
2. **Defile** : le public applaudit depuis son telephone (popularite).
3. **Entrainement** : +1 dans une caracteristique, note des Juges (ou cacher son jeu).
4. **Interview** : choix du ton (humble, arrogant, touchant, drole, mysterieux).
5. **Arene** : chaque manche, en secret, une zone voisine et une action (fouiller, se cacher, attaquer, se reposer). Alliances proposees puis acceptees ou refusees, trahisons, colis des sponsors (elimines, MJ, popularite). Les zones ferment a partir de la manche 5, finale a la manche 11.

Les caracteristiques evoluent selon les actions (elimination, esquive, cachette reussie, trahison...).

## Roles (meme code de salle pour tous)
- `?salle=CODE&role=arene` : ecran a streamer, c'est lui qui fait tourner la partie.
- `?salle=CODE&role=joueur` : un tribut, sur telephone.
- `?salle=CODE&role=mj` : maitre du jeu (facultatif).
- `?salle=CODE&role=bot&n=6` : faux joueurs pour tester (`&rapide=1` pour aller vite).
- `&local=1` : test entre onglets d'un meme navigateur, sans reseau.

## Fichiers
- `moteur.js` : regles du jeu, sans dependance au navigateur (testable sous Node).
- `index.html` : les ecrans. Synchronisation par Supabase Realtime (Broadcast).
