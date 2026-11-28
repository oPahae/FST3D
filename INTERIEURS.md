# v0.8 — Mondes intérieurs

Portes enterables : triangle jaune inversé qui flotte et tourne ; près de la porte, le message « Appuyez sur K pour entrer ». Fondu, puis changement de monde. Dans la salle, la porte de sortie a le même marqueur (« K pour sortir »).

| Porte (campus) | Monde | Photos |
|---|---|---|
| 2 portails du porche en face de Block B (bâtiment « NE court bldg ») | Bibliothèque | mondes/bibliotheque |
| portes d'Amphi 2, Amphi 6 (2 chacun), S1, S2, S3 | Amphi | mondes/amphi |
| porte « D04 » (niche du connecteur Est, côté jardin) | Salle D04 | mondes/d04 |

Code : `src/interiors/` (WorldManager, doors, library, amphi, d04, kit, textures, roomkit). Les portes sont déclarées dans les configs d'architecture avec `enter: 'library'|'amphi'|'d04'` (+ `slot`).
Debug : `?world=library|amphi|d04&slot=0` démarre directement dans un intérieur.

## v3.1 — modifications
- Bibliothèque : portes aux coins de la face latérale (fenêtres), comptoir orange sur toute la longueur entre elles.
- Amphi : entrée latérale en bas (côté scène), deux blocs de tabories avec allée centrale, tabories escaladables en sautant, éclairage adouci.
- D04 : salle agrandie (12 × 11 × 4 m), tableau « By Pahae Ras Lpota », écran = photo fournie.
  - Près du tableau : K pour écrire (vue première personne, main animée, Retour arrière efface, Échap quitte).
  - Sur une chaise de poste : K pour démarrer le PC → mot de passe `fsts@2024` → https://www.pahae.online dans une iframe (bouton « Ouvrir dans un onglet » si le site refuse l'intégration).
- Personnages supprimés, FOV de course réduit, indication « K » plus petite.

## v3.2
- Bibliothèque : comptoir élargi (une rangée de tables retirée), zone personnel derrière la vitre avec tables + PC (inaccessible) ; porte gauche ↔ coin gauche, porte droite ↔ coin droit (entrée et sortie) ; éclairage par source sous chaque luminaire.
- D04 : les deux tableaux sont inscriptibles ; PC = écran dans le moniteur 3D (sans barre des tâches) ; rangée unique de PC contre les fenêtres du mur est ; placard de fer + serveur dans le coin ; table blanche devant la chaise bleue ; éclairage révisé.

## v3.3
- PC D04 : caméra plus proche, de face, cadre du moniteur visible. Comptoir orange fermé aux deux extrémités. Petit kiosque blanc (2×2 m, vitre noire opaque) dans le coin nord-ouest de la bibliothèque.

## v4.0 — Buvette
- Entrée : porte vitrée du milieu de la façade de la Buvette (K pour entrer / sortir).
- Caisse (3apdlah) : K → menu (↑↓ produit, ←→ quantité, K valider) → tickets (1, 2, 3, 4, 5, 7 dh, nombre minimal).
- Comptoir (opama) : K → donne les tickets, reçoit les produits (affichés dans le badge en haut à droite).
- Billard : K près d'une des 3 tables → 8-ball contre l'ordinateur (← → viser, K jauge puis K frapper, Échap quitter). Règles : table ouverte, groupes, faute = blanche en main, victoire/défaite sur la 8.

## v4.1 — Buvette (corrections)
- Salle 17 × 27 m ; entrée sur le mur ouest à côté de la caisse (Coca à gauche de la porte) ; caisse dans le coin nord-ouest ; comptoir au niveau du mur avec la salle de service visible derrière (opama) ; 3 grandes fenêtres sol-plafond sur le mur sud ; 2 billards verticaux au fond.
- Billard « golvazer » : 7 jaunes, 7 rouges, 1 noire ; faute = 2 coups pour l'adversaire + blanche en main.
- Porte extérieure sur la face du boulevard (côté est de la Buvette).

## v4.2
- Buvette : façade inchangée, seulement le triangle d'entrée devant la face du boulevard (K pour entrer).
- Golvazer : blanche empochée = 2 coups pour l'adversaire + blanche posée dans le premier quart de la table (ligne jaune) ; toucher d'abord une balle adverse = 2 coups.

## v8
- **Terrain de foot** : porte (marqueur ▼ + K) dans la clôture du mini‑terrain, à côté du poteau d'éclairage le plus proche. Monde `foot` (`src/interiors/foot.js`) : pelouse, lignes, 2 buts avec filets, clôture. Ballon : courez dedans pour dribbler, **K** pour tirer (aide à la visée vers le but), « BUT ! » + compteur, remise au centre.
- **Couloirs des Blocks A–D** : poteaux/poutres du cloître (matériau `graphite`) passés du gris foncé au beige.
- **Écran D04** : image `public/textures/d04-screen.jpg` (bg-ecran.jpg, 16:10). Devant l'écran, **K** le démarre : barre latérale à droite avec les vidéos de `public/vids/` (↑/↓ + K/Entrée ou clic, Espace pause, Échap quitte).
- Vidéos : déposez vos fichiers `.mp4/.webm` dans `public/vids/` puis relancez `npm run dev` / `npm run build` (ou `npm run vids`) : `index.json` est régénéré automatiquement.

## v8.1
- Terrain de foot : la porte de sortie est du même côté et à la même position que la porte d'entrée.
- Buvette : triangle d'entrée décalé d'environ 1,9 m vers la gauche (devant la 2e porte).
- Écran D04 : la vidéo est affichée telle quelle (sans éclairage ni correction de luminosité). Bouton « Lumière » dans la barre latérale (ou touche **L**) pour éteindre/allumer la salle ; la lumière revient en quittant l'écran.

## v9 — Phase RPG
- **Contrôles** : la caméra se contrôle uniquement à la souris (cliquer sur le jeu pour capturer le curseur ; regard libre, jusqu'au ciel). **V** bascule vue 3e personne / vue yeux. Les flèches ne tournent plus la caméra.
- **Inventaire (9 cases)** : 1–9 ou molette ; **clic gauche** = utiliser (manger/boire 2 s, recharger le Gun) ; **clic droit** = attaquer avec l'objet (épée, tir, lancer d'Ender Pearl). **R** ouvre l'inventaire (glisser‑déposer). Départ : Wooden sword (damage 2) + 5 pommes. Piles de 64 : pommes, Golden/Enchanted Golden Apple, potions, Ender Pearl.
- **Stats** : santé 10, faim 10 (‑1 / 15 s), régénération lente quand la faim est pleine, damage de base 1. Nom + damage de l'objet affichés 3 s au changement. Effets (Strength, Speed, Invisibility, Regeneration, Untouchable) + timers en haut à droite.
- **Minimap** (bas droite) : carte du secteur proche, monstres = cercles rouges.
- **9 boss** dans l'ordre : Tal7a 20, Polfan 30, Po3iyad 40, Shipani 60, 3apod 50, 9ash9ashi 70, L7arti 80, Pnmkhlof 100, Nasserdine 200 (de plus en plus grands). Pouvoirs implémentés comme décrit (potions de poison, marteau + séisme toutes les 5 s, électricité, invocations toutes les 30 s, gun, téléportation, feu, épée, boules d'énergie, régénération, obscurité). Le boss apparaît à un endroit aléatoire accessible ; sa barre de vie est en haut de l'écran avec « Stage n/9 ».
- Monstres/boss uniquement dans le monde extérieur. Monstre tué = 1 diamant ; boss tué = diamants = sa santé.
- **Tofi9** (Buvette des profs, nouvelle porte avec triangle) : boutique en diamants (liste complète du cahier des charges).
- Transition entre stages ; après le 9e boss : le Doyen Abdelmajid FARCHI, médaille d'or et « The End ».

## v9.1
- Minimap plus large (≈140 m de rayon) ; Buvette des profs = point vert (collé au bord si loin). Distance au boss en mètres sous sa barre de vie.
- Regard à la souris actif dès le début (sans clic), capture du curseur automatique à la première touche/clic ; caméra sans lissage (plus réactive) ; personnage décalé à gauche du crosshair.
- Clic gauche = attaquer (il faut viser la cible avec le crosshair), clic droit = utiliser. Manger/boire = animation (bras/objet vers la bouche), plus de barre de progression.
- Touches 1–9 par code physique (sans Maj sur AZERTY). Barres santé/faim/boss redessinées.
- Mort : le boss garde sa place et sa vie, le stage ne recommence pas. Monstres/boss voient à ~400 m.

## v9.2
- Souris : deltas accumulés et appliqués une fois par frame (légèrement lissés), sensibilité réduite ; noms de lieux masqués par défaut (O pour les afficher) et ombres/pixel ratio allégés pour la fluidité.
- Régénération ×2 (1 PV / 2,5 s), perte de faim ÷2 (‑1 / 30 s). Ender Pearl : clic droit. Pnmkhlof 300 PV, Nasserdine 500 PV.
- Gun à 0/8 : disparaît. Case « X » dans l'inventaire : y déposer un objet le jette. Bouton « Rejouer » cliquable (curseur libéré).

## v9.3
- View bobbing : rebond vertical, léger balancement, roulis et pulsation du FOV en marchant (plus fort en courant, plus marqué en vue yeux).
- Souris : sensibilité constante (deltas appliqués tels quels, plus de lissage) ; les sauts parasites du pointer-lock (> 300 px par événement) sont ignorés pour éviter les rotations de 180°.
- Portée d'attaque au corps à corps doublée (5,4 m).

## v9.4 — Paramètres (Échap) & view bobbing
- Le view bobbing ne fait plus varier le FOV : uniquement balancement (hauteur, côté, roulis).
- Échap ouvre/ferme le menu Paramètres (le jeu est en pause) : sensibilité souris, inversion axe Y, FOV, intensité du bobbing, remappage des touches (avancer, reculer, gauche, droite, courir, sauter, interagir, vue, inventaire, noms), valeurs par défaut.
- Réglages sauvegardés dans le navigateur (localStorage `fst-settings`) ; la bande d'aide en bas suit les touches choisies.

## v9.5 — Paramètres refaits, freinage, icônes SVG
- Paramètres : panneau latéral (onglets « Souris & vue » / « Touches »), curseurs, interrupteur, touches façon clavier ; tout s'applique en direct (le FOV se voit immédiatement derrière le panneau), aucun bouton d'enregistrement (sauvegarde automatique), bouton « Par défaut ».
- Déplacement avec inertie : accélération rapide, glissement court et progressif après relâchement (`Player.js`, vx/vz).
- Plus aucun emoji : jeu d'icônes SVG maison dans `src/ui/icons.js` (diamant, ballon, ampoule, lune, ticket, boissons/plats de la buvette…).

## v9.6 — Bosses, monstres et items redessinés
- `src/game/mobs.js` : humanoïde détaillé (manches, gants, bottes, genouillères, ceinture, yeux, sourcils, crocs) + identité propre à chaque boss (bandeau/barbe Tal7a, capuche et fioles Polfan, casque à cornes Po3iyad, cheveux d'éclairs Shipani, chapeau/manteau 3apod, cheveux de flammes 9ash9ashi, armure/bouclier L7arti, couronne Pnmkhlof, cornes/anneau violet Nasserdine) avec cape qui ondule et orbes qui tournent.
- Monstres : 3 variantes aléatoires (diablotin à cornes et queue, brute à pointes et défenses, crâne masqué).
- Items : icônes 64 px ombrées/contournées (épées, pommes, perle, pistolet, potions, diamant) et modèles 3D plus détaillés (lame biseautée, garde dorée, pommeau, pomme avec feuille, fiole de verre…).
