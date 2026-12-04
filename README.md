# 🧟 FST Zombie Virus

**Jeu 3D jouable dans le navigateur, situé sur le campus de la Faculté des Sciences et Techniques de Settat (FSTS).**

Un virus zombie s'est répandu à la FST : les professeurs sont infectés et attaquent tout ce qui bouge. Tu es l'étudiant, le dernier espoir de la faculté. Explore le campus en 3D, équipe-toi, affronte les 9 professeurs-boss l'un après l'autre et libère la FST.

Construit avec **Three.js** et **Vite**, sans moteur de jeu : le campus, les bâtiments, les intérieurs, les personnages, les icônes et même les sons sont générés par du code.

> Version bureau uniquement. Sur téléphone ou tablette tactile, une page « version mobile bientôt disponible » s'affiche.

---

## Sommaire

1. [Lancer le projet](#-lancer-le-projet)
2. [Le jeu](#-le-jeu)
3. [Contrôles](#-contrôles)
4. [Le campus et les lieux à visiter](#-le-campus-et-les-lieux-à-visiter)
5. [Les 9 professeurs-boss](#-les-9-professeurs-boss)
6. [Objets, boutique et effets](#-objets-boutique-et-effets)
7. [Fin de partie](#-fin-de-partie)
8. [Musiques et sons](#-musiques-et-sons)
9. [Architecture du code](#-architecture-du-code)
10. [Personnaliser le jeu](#-personnaliser-le-jeu)
11. [Scripts et tests](#-scripts-et-tests)
12. [Technologies](#-technologies)

---

## 🚀 Lancer le projet

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm install        # installe Three.js, Vite, etc.
npm run dev        # serveur de développement (ouvre le navigateur)
npm run build      # build de production dans dist/
npm run preview    # sert le build de production en local
```

`dev` et `build` régénèrent automatiquement l'index du diaporama de l'écran D04 (`public/ecran/index.json`) avant de démarrer.

### Musiques (optionnel)

Les fichiers musicaux ne sont pas obligatoires. Pour avoir la bande-son, dépose tes fichiers dans `public/osts/` :

| Fichier | Quand il joue |
|---|---|
| `lobby.mp3` | écran d'accueil |
| `main.mp3` | thème principal (exploration, intérieurs) |
| `<clé du boss>.mp3` | pendant le stage du boss, ex. `Tal7a.mp3`, `Nasserdine.mp3` |
| `end.mp3` | après la mort du dernier boss, jusqu'à la fin |

Un fichier absent est simplement ignoré (le boss retombe sur le thème principal).

### Démarrer directement dans un intérieur

Pour tester une salle sans traverser le campus : `?world=library|amphi|d04|…&slot=0` dans l'URL.

---

## 🎮 Le jeu

1. **Écran d'accueil** : chargement avec barre de progression, puis bouton « Entrer dans le jeu ». « Single player » lance la partie ; « Multi player » est verrouillé (bientôt). Un bouton « Donner mon avis » ouvre un formulaire de feedback.
2. **Prologue** : le Doyen t'attend dans le passage menant à l'East connector patio. Il t'explique le virus, te donne la **minimap** et te désigne **Tofi9**, le seul professeur épargné.
3. **Tofi9** t'attend à la Buvette des profs (point vert sur la minimap, flèche et distance en haut de l'écran). Il te remet une épée en bois et 5 pommes.
4. **9 stages** : à chaque stage, un boss apparaît quelque part sur le campus. Trouve-le (sa distance s'affiche sous sa barre de vie) et bats-le. Les boss gagnent en taille, en points de vie et en pouvoirs.
5. **Finale** : après le 9ᵉ boss, cinématique, Doyen, médaille d'or et écran « The End » avec ta note.

### Règles de survie

- **Santé** : 10 cœurs. **Faim** : 10, elle baisse avec le temps. Quand elle est pleine, la santé se régénère lentement.
- Les monstres et les boss n'existent que **dans le monde extérieur**. Les **intérieurs sont des zones sûres**.
- Si tu meurs, le boss garde sa place et sa vie : tu retournes simplement le chercher, le stage ne recommence pas.
- Un monstre tué donne 1 diamant ; un boss donne le quart de ses points de vie en diamants.
- Les boss invoquent des monstres toutes les 30 secondes.

---

## ⌨️ Contrôles

La caméra se contrôle à la souris (le curseur est capturé automatiquement à la première touche ou au premier clic). Toutes les touches sont **remappables** dans le menu Paramètres.

| Action | Touche par défaut |
|---|---|
| Avancer / reculer / gauche / droite | `Z` `S` `Q` `D` (disposition AZERTY) |
| Courir | `Maj` |
| Sauter | `Espace` |
| Interagir / entrer / sortir | `K` |
| Changer de vue (3ᵉ personne / yeux) | `V` |
| Inventaire | `R` |
| Afficher les noms des lieux | `O` |
| Choisir un objet | `1`–`9` ou molette |
| Attaquer avec l'objet en main | clic gauche (viser avec le crosshair) |
| Utiliser : manger, boire, recharger, lancer une perle | clic droit |
| Menu Paramètres (pause) | `Échap` |

Le déplacement a de l'inertie (accélération rapide, glissement court), et le *view bobbing* (balancement de la caméra en marchant) est réglable.

### Menu Paramètres (`Échap`)

Le jeu est mis en pause. Trois onglets, avec sauvegarde automatique dans le navigateur (`localStorage`) :

- **Souris & vue** : sensibilité, inversion de l'axe vertical, FOV, intensité du bobbing.
- **Touches** : remappage de toutes les actions.
- **Audio** : volume général, musique, effets sonores, et carte « En cours de lecture » (image, titre, artiste).

### Inventaire

9 cases dans la barre du bas. `R` ouvre l'inventaire complet : glisser-déposer pour déplacer les objets, et déposer un objet sur la case **X** le jette. Les consommables se cumulent par piles de 64.

---

## 🏫 Le campus et les lieux à visiter

Le campus est reconstruit en 3D d'après une image satellite et des photos : bâtiments (blocs A–D, administration, amphis, cloîtres, passages, escaliers, toits), cours à damier, jardins, arbres, routes, trottoirs, pergola, serre, abris pour voitures, clôtures. La géographie vient d'un fichier de données (`public/data/WorldLayout.json`) et le rendu est généré par du code.

Des **portes enterables** sont marquées par un triangle jaune qui tourne. Près d'une porte, appuie sur `K`. Les lieux entrables sont des points jaunes sur la minimap.

| Lieu | Ce qu'on y fait |
|---|---|
| **Bibliothèque** | Comptoir, tables, zone du personnel, petit kiosque. |
| **Amphithéâtres** (Amphi 2, Amphi 6, S1, S2, S3) | Gradins avec allée centrale, tables escaladables en sautant. |
| **Salle D04** | Salle informatique : deux tableaux sur lesquels écrire (`K`, vue première personne), PC allumables, écran géant avec diaporama d'images (`‹` `›`, flèches, `L` pour la lumière). |
| **Buvette** | Caisse (menu, quantités, tickets de 1 à 7 dh), comptoir (échange tickets contre produits), 2 billards. |
| **Billard « golvazer »** | 8-ball contre l'ordinateur : viser, jauge de puissance, règles complètes (groupes, fautes, blanche en main). |
| **Terrain de foot** | Mini-terrain avec buts et filets : dribbler, tirer avec `K` (aide à la visée), compteur de buts. |
| **Buvette des profs** | La boutique de Tofi9 (voir plus bas). |

---

## 👹 Les 9 professeurs-boss

Chaque boss a un look et des pouvoirs propres (modèle humanoïde détaillé : cape qui ondule, orbes qui tournent, accessoires uniques).

| Stage | Boss | PV | Pouvoirs |
|---|---|---|---|
| 1 | Tal7a | 20 | Corps à corps |
| 2 | Polfan | 30 | Potions de poison à distance |
| 3 | Po3iyad | 60 | Marteau et séisme |
| 4 | Shipani | 100 | Foudre et corps à corps |
| 5 | 3apod | 150 | Pistolet, invocation de monstres |
| 6 | 9ash9ashi | 250 | Boules de feu, téléportation, invocations |
| 7 | L7arti | 300 | Épée, invocations |
| 8 | Pnmkhlof | 400 | Boules d'énergie, invocations, régénération |
| 9 | Nasserdine | 500 | Tous les pouvoirs + obscurité |

Les monstres ordinaires existent en 3 variantes aléatoires (diablotin, brute, crâne masqué).

---

## 🗡️ Objets, boutique et effets

### Boutique de Tofi9 (en diamants)

| Objet | Prix | Effet |
|---|---|---|
| Apple | 1 | Faim +3 |
| Golden Apple | 10 | Faim +10 |
| Enchanted Golden Apple | 50 | Faim +10, intouchable 20 s |
| Stone / Iron / Diamond Sword | 10 / 20 / 30 | Dégâts 4 / 8 / 15 |
| Ender Pearl | 10 | Téléportation (clic droit pour lancer) |
| Gun | 40 | Dégâts 4 par tir, chargeur de 8 (disparaît à 0) |
| Potions (Strength, Speed, Invisibility, Regeneration) | 10 chacune | Dégâts ×2, vitesse ×2, invisibilité, régénération ×2 pendant 20 s |

Les effets actifs et leurs minuteurs s'affichent en haut à droite de l'écran.

---

## 🏁 Fin de partie

1. **Mort de Nasserdine** : les monstres meurent, son énergie se dissipe, il s'affaisse puis explose. Une onde d'énergie traverse la FST.
2. Les **9 professeurs réapparaissent guéris** et redevenus humains devant toi, te remercient ; Tofi9 arrive te féliciter.
3. **Le Doyen** te remet une médaille d'or.
4. **Écran « The End »** : note de 1 à 5 étoiles (selon le temps et le nombre de morts), statistiques (temps, morts, professeurs libérés, monstres vaincus, diamants gagnés), saisie du nom du joueur et crédits défilants.

Le chronomètre démarre avec « Single player », s'arrête à la mort de Nasserdine, et les pauses ne comptent pas.

---

## 🔊 Musiques et sons

- **Effets sonores** : 46 fichiers `public/sounds/*.mp3` créés par synthèse (`python3 tools/gen_sounds.py` les régénère, `python3 tools/gen_sounds.py eat` n'en régénère qu'un). Pas sur gazon ou sol dur selon le terrain, épées, pistolet, perle, manger, boire, monstres, boss, pouvoirs, etc.
- **Sons spatialisés** : volume selon la distance et panoramique gauche/droite pour les ennemis.
- **Musique** : lecture en boucle avec fondu enchaîné et 1 seconde de silence entre deux pistes. Tous les thèmes sont préchargés en arrière-plan pour que celui du boss démarre dès l'écran « Stage N/9 ». La piste voulue est recalculée à chaque image à partir de l'état du jeu (`Game.musicFor()`), donc elle ne peut pas rester bloquée.
- **Carte « En cours de lecture »** : titre, artiste et image de chaque morceau sont décrits dans `public/config.json`.

---

## 🧱 Architecture du code

```
fst3D/
├── index.html                 Page unique, styles de base et conteneurs
├── vite.config.js
├── public/
│   ├── data/WorldLayout.json  Géographie du campus (unités normalisées)
│   ├── reference/             Image satellite de référence
│   ├── sounds/                Effets sonores (.mp3)
│   ├── osts/                  Musiques (optionnel, voir plus haut)
│   ├── ecran/                 Images du diaporama de l'écran D04
│   ├── textures/              Textures (écran D04)
│   ├── config.json            Titre / artiste / image de chaque musique
│   ├── home.png, logo.png     Image d'accueil et logo
│   └── tel/                   Page « version mobile bientôt disponible »
├── src/
│   ├── entry.js               Détection mobile, redirection
│   ├── main.js                Démarrage, boucle principale, entrées clavier
│   ├── config.js              Réglages de rendu
│   ├── CampusWorld.js         Assemblage du campus extérieur
│   ├── data/people.js         ⭐ Noms des professeurs, de Tofi9 et du Doyen
│   ├── layout/                Chargement de WorldLayout.json
│   ├── architecture/          Génération des bâtiments (façades, toits, escaliers, passages)
│   │   ├── configs/           Description de chaque bâtiment
│   │   └── generators/        Blocs, halls, serre, abri voiture, décors…
│   ├── environment/           Terrain, routes, arbres, textures
│   ├── world/                 Ciel, étiquettes, géométrie utilitaire
│   ├── gameplay/              Joueur, collisions, type de sol
│   ├── interiors/             Mondes intérieurs (bibliothèque, amphi, D04, buvette,
│   │                          billard, foot, boutique, buvette des profs…) et WorldManager
│   ├── game/                  Couche RPG
│   │   ├── game.js            États du jeu, stages, prologue, fin
│   │   ├── enemies.js         Boss, monstres, IA, pouvoirs
│   │   ├── mobs.js            Modèles 3D des boss et monstres
│   │   ├── items.js           Objets, icônes et modèles 3D
│   │   ├── finale.js          Cinématique de fin
│   │   ├── audio.js           Moteur audio (effets + musiques)
│   │   ├── hud.js             Interface en jeu
│   │   └── settings.js        Menu Paramètres et touches
│   ├── ui/                    Accueil, écran de fin, icônes SVG, feedback, page mobile
│   └── net/mail.js            Envoi du feedback et du résultat de fin
├── scripts/                   Validation du layout, tests d'accessibilité, index du diaporama
├── tools/gen_sounds.py        Synthèse des effets sonores
├── qa/                        Tests de comportement automatisés
└── INTERIEURS.md              Journal détaillé des versions
```

### Points d'architecture notables

- **Données séparées du rendu** : le plan du campus est dans un JSON, les bâtiments sont décrits par des configs puis construits par des générateurs. Les géométries identiques sont instanciées pour rester fluide.
- **Collisions** : `CollisionWorld` gère polygones, cercles et surfaces de sol (terrain en pente compris). Les ennemis naviguent sur une grille et suivent un champ de flux vers le joueur.
- **Intérieurs** : `WorldManager` bascule entre le campus et chaque salle (fondu), chaque salle est une `Interior` avec ses murs, ses collisions, ses sorties et ses « stations » interactives.
- **Couche RPG isolée** : tout le gameplay (santé, faim, inventaire, boss) vit dans `src/game/` et ne s'active que dans le monde extérieur.
- **Aucun asset graphique lourd** : textures procédurales, icônes d'objets dessinées en Canvas 2D, icônes d'interface en SVG maison.

---

## 🛠️ Personnaliser le jeu

| Je veux… | Fichier |
|---|---|
| **Renommer un professeur, Tofi9 ou le Doyen** | `src/data/people.js` (seul fichier à modifier) |
| Changer les noms dans les crédits, le titre ou l'auteur | constante `CREDITS` dans `src/ui/endScreen.js` |
| Modifier les points de vie ou les pouvoirs d'un boss | `src/game/enemies.js` |
| Modifier le catalogue de la boutique | `CATALOG` dans `src/interiors/profs.js` |
| Ajouter ou changer des objets | `src/game/items.js` |
| Changer les images du diaporama de l'écran D04 | déposer les images dans `public/ecran/` puis relancer `npm run dev` ou `npm run build` |
| Changer titre, artiste ou image d'un morceau | `public/config.json` |
| Changer l'image d'accueil | `public/home.png` |
| Changer le destinataire ou le relais du feedback | constantes en haut de `src/net/mail.js` |

> ⚠️ Dans `src/data/people.js`, ne renomme pas les **clés** de `BOSS_NAMES` : ce sont des identifiants internes (nom des fichiers de musique, clés de `config.json`, apparence des boss). Seules les **valeurs** sont les noms affichés.

---

## 🧪 Scripts et tests

| Commande | Rôle |
|---|---|
| `npm run validate` | Vérifie la cohérence de `WorldLayout.json` |
| `npm run test:arch` | Teste la génération des bâtiments |
| `npm run test:reach` | Calcule la part du campus accessible à pied depuis le point d'apparition et détecte les poches fermées |
| `npm run assumptions` | Exporte la liste des hypothèses du modèle (vérifié, déduit, supposé) |
| `npm run ecran` | Régénère l'index du diaporama de l'écran D04 |
| `npm run qa:install` | Installe les dépendances des tests automatisés (Puppeteer) |
| `npm run qa:behaviour` | Tests de comportement dans un navigateur sans interface (après `npm run build`) |

---

## 🧰 Technologies

- [Three.js](https://threejs.org) r170 pour le rendu 3D WebGL
- [Vite](https://vitejs.dev) 5 pour le build et le serveur de développement
- JavaScript (modules ES), sans framework
- Web Audio API pour les effets sonores, `HTMLAudioElement` pour les musiques en boucle
- Canvas 2D pour la minimap et les icônes d'objets, SVG pour les icônes de l'interface
- `polygon-clipping` pour les opérations géométriques sur les plans

---

## 👤 Auteur

**LAMRISSI Bahaa-eddine**, projet « FST Zombie Virus », en hommage à la Faculté des Sciences et Techniques de Settat.

Le plan du campus est approximatif : relevé à l'œil sur une image satellite, les hauteurs de bâtiments ne sont pas des données réelles.
