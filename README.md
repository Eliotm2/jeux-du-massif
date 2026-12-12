# Les Jeux

Jeu de survie entre copains, a jouer en direct (stream Discord). Deux univers au choix : **Les Jeux du Massif** (station de ski) ou **Les Hunger Games** (arene classique).

## Deroulement (30 a 45 min), inspire de Dernier Canon
1. **Moisson** : chaque tribut recoit une station/un district et une fiche aleatoire (force, agilite, endurance, discretion, charisme).
2. **Avant l'arene, en scenes a choix sur le telephone** : l'Appel, le Defile (puis applaudissements du public), deux jours d'entrainement (caracteristiques et savoirs), l'evaluation par les juges, l'interview (rester coherent pour les sponsors). Alliances proposees a distance, acceptees ou refusees.
3. **Arene** : une carte globale de 14 lieux en 4 secteurs. Chaque manche : choisir ou aller (lieu voisin), puis vivre une scene racontee (lieu, evenement, ou rencontre si un autre tribut est au meme endroit : main tendue, attaque, fuite, cachette ; avec un allie : faire equipe, veiller, trahir).
4. **Brouillard** : chacun ne voit que sa position, ses allies et ce qu'il repere. Le stream montre la carte, les evenements et les morts. Le MJ voit tout.
5. Les lieux ferment un a un a partir de la manche 5 ; finale a la manche 11 (tout le monde au centre). Les elimines deviennent sponsors.

## Roles (meme code de salle pour tous)
- `?salle=CODE&role=arene` : ecran a streamer, c'est lui qui fait tourner la partie.
- `?salle=CODE&role=joueur` : un tribut, sur telephone.
- `?salle=CODE&role=mj` : maitre du jeu (facultatif).
- `?salle=CODE&role=bot&n=6` : faux joueurs pour tester (`&rapide=1` pour aller vite).
- `&local=1` : test entre onglets d'un meme navigateur, sans reseau.

## Fichiers
- `contenu.js` : univers, cartes, scenes (tous les textes).
- `moteur.js` : regles du jeu, sans dependance au navigateur (testable sous Node).
- `index.html` : les ecrans. Synchronisation par Supabase Realtime (Broadcast).
