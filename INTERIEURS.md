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

## v10 — Sons et musiques
- **Effets sonores** : 46 fichiers `public/sounds/*.mp3` créés par synthèse (`python3 tools/gen_sounds.py` les régénère) : pas sur gazon / sol dur (3 variantes), épée (coup dans le vide, impact), pistolet (tir, vide, rechargement), ender pearl (lancer, téléportation), manger, boire, dégâts/mort du joueur, monstres (grognement, pas, attaque, dégâts, mort), bosses (rugissement, pas lourds, coup, dégâts, mort) et pouvoirs (marteau, poison, foudre/tonnerre, boule de feu, énergie, téléportation, invocation, obscurité), régénération, diamant, fin de stage.
- Les sons des ennemis sont **spatialisés** (volume selon la distance, panoramique gauche/droite) ; le rugissement/les pas d'un boss sont plus graves quand il est grand.
- Le type de sol (gazon / dur) est détecté sous le joueur (`src/gameplay/surface.js`, mis en cache par case de 1,5 m).
- **Musiques** : `public/osts/main.mp3` (thème principal) et `public/osts/<NomDuBoss>.mp3` (ex. `Tal7a.mp3`), lues en boucle avec fondu enchaîné. Le thème d'un boss démarre quand il t'attaque ; retour au thème principal à ta mort / sa défaite / en intérieur. Fichier absent = ignoré (le boss prend le thème principal). Voir `public/osts/LISEZ-MOI.txt`.
- **Paramètres → onglet Audio** : volume général, musique, effets sonores (appliqués en direct, sauvegardés).

## v10.1 — Correctifs sons
- Détection du sol : l'herbe « ground » (grande pelouse entre les bâtiments) n'était pas reconnue → les pas sonnaient « sol » presque partout. Corrigé (gazon = pelouses + terrain ouvert).
- Nouveau son d'épée (3 variantes) : « swish » aérien dont le spectre monte vers l'aigu + fin liseré métallique.
- Nouveau pas sur sol dur (3 variantes) : talon (transitoire + résonance + choc grave) puis pointe du pied.

## v10.2 — Sons plus doux
- Pas sur sol dur : simple « tap » étouffé (grave, sans claquement ni sifflement), volume réduit.
- Épée : coup dans le vide = souffle grave et court (sans sifflement/métal) ; impact = choc sourd (sans résonance métallique) ; volumes réduits.

## v11 — Accueil, prologue, musique persistante
- Vies des boss : Tal7a 20, Polfan 30, Po3iyad 60, Shipani 100, 3apod 150, 9ash9ashi 250, L7arti 300, Pnmkhlof 400, Nasserdine 500.
- Paramètres : largeur du toggle « Inverser l'axe vertical » corrigée.
- Musique : le thème d'un boss reste actif (même dans les intérieurs et à l'écran de mort) jusqu'à sa défaite (`engaged`).
- **Écran d'accueil** (`src/ui/lobby.js`) : fond `public/home.png` (dégradé si absent), musique `public/osts/lobby.mp3`, « Single player » et « Multi player » (verrouillé, cadenas + « Ce mode sera disponible bientôt »).
- **Prologue** : spawn dans le passage menant à l'East connector patio ; le Doyen explique le virus zombie, donne la minimap (en bas à droite) et désigne Tofi9 (point vert). Distance affichée en haut de l'écran (avec flèche). Tofi9 donne Wooden Sword + 5 Apples ; les stages commencent en sortant de la buvette (musique : main.mp3 avant, thème du boss ensuite). L'inventaire démarre vide.
- Tofi9 se tient désormais sur le sol de la buvette des profs, devant le comptoir (plus dans la caisse).

## v11.1 — Corrections
- Musique : le thème du boss du stage joue aussi pendant les deux écrans de transition (« Stage terminé » et « Stage N/9 ») ; main.mp3 seulement avant le premier stage et à la fin.
- Son « manger » refait (croquement net + mastication douce) ; `python3 tools/gen_sounds.py eat` ne régénère que ce son.
- Minimap : les lieux entrables sont des points jaunes (la buvette des profs reste verte).
- Écran D04 : slider d'images de `public/ecran/` (plus de `public/vids/`) : boutons ‹ ›, curseur, flèches ← →, glissement animé, L = lumière. `npm run ecran` (ou dev/build) régénère `public/ecran/index.json`.
- Triangles d'entrée visibles à travers les murs quand on est à plus de 12 m.
- Menu Paramètres : Échap ne le rouvre plus juste après l'avoir fermé ; un clic en dehors du panneau le ferme.
- Diamants : un boss donne 1/4 de ses points de vie (Shipani 25, Nasserdine 125…).

## v12 — Accueil illustré, fin de jeu
- **Accueil** : nouvelle image `public/home.png` (design adapté : titre en haut, boutons en bas). Un écran de chargement avec barre de progression (image + musique `lobby.mp3` + construction du campus) s'affiche d'abord ; la page n'apparaît qu'une fois tout chargé.
- **Musique** : 1 seconde de silence entre deux pistes (fondu sortant, pause, fondu entrant) — `audio.js`.
- **Mort de Nasserdine** (`src/game/finale.js`) : les monstres meurent ; son énergie se dissipe, il s'affaisse peu à peu, puis explose ; l'onde d'énergie traverse toute la FST ; les 9 boss apparaissent devant le joueur, guéris et redevenus humains ; Pnmkhlof remercie, Nasserdine dit que le joueur est le héros de la FST, les autres profs remercient ; Tofi9 arrive et félicite ; puis scène du Doyen et de la médaille.
- **Écran « The End »** (`src/ui/endScreen.js`) : note sur 5 étoiles (temps + morts), statistiques (temps, morts, professeurs libérés, monstres vaincus, diamants gagnés) et crédits défilants. Les noms des crédits se modifient dans la constante `CREDITS` du fichier.
- Le chronomètre démarre avec « Single player » et s'arrête à la mort de Nasserdine ; les pauses (Échap) ne comptent pas.

## v12.1 — Raccourcis de test
- **Maj + Ctrl + Alt + S** : commence le jeu sur place (saute le prologue et Tofi9, donne l'épée en bois et les pommes, minimap, lance le stage 1).
- **Maj + Ctrl + Alt + G** : donne une « Netherite Sword » (dégâts 250).

## v12.2
- Musique : à la mort de Nasserdine, son thème s'arrête et `public/osts/end.mp3` joue jusqu'à la fin du jeu (thème principal si le fichier est absent).
- Crédits : partie « Sons & musiques » supprimée, « Technologies » détaillée, auteur : LAMRISSI Bahaa-eddine.

## v13
- **Bug de musique bloquée corrigé** : la cause était qu'une piste encore « en chargement » (ou jamais signalée prête) empêchait le changement de piste, la musique du stage précédent restait alors jusqu'à la fin. Désormais : la musique voulue est dérivée de l'état du jeu à chaque frame (`Game.musicFor()`), la piste cible est toujours la piste demandée (seul un fichier absent ramène au thème principal, et un fichier bloqué plus de 6 s laisse le thème principal en attendant), un chien de garde relance les pistes qui ne chargent pas, et une transition ne peut pas durer plus de 6 s.
- Accueil : plus de texte « Clique n'importe où… » ; la musique est lancée dès la fin du chargement (si le navigateur bloque l'autoplay, elle démarre au premier clic/touche).
- Son des pas sur sol dur augmenté.
- **Maj + Ctrl + Alt + T** : téléporte à côté du boss actuel.
- Polfan (version humaine) : femme avec foulard et jupe longue. Tofi9 : chauve, avec barbe.
- Touche C (lignes de collision) supprimée.
- Paramètres > Audio : le texte est remplacé par la carte « En cours de lecture » (image, titre, propriétaire) lue dans `public/config.json`.

## v14
- **Feedback** (écran d'accueil, bouton « Donner mon avis ») : formulaire nom complet / email / message (validation), envoyé par `src/net/mail.js` vers `https://pahae-utils.vercel.app/api/mail?email=lam.bahae7@gmail.com&subject=…&text=…&html=…`. Le destinataire et l'URL du relais sont les constantes en haut de ce fichier.
- **Fin de jeu** : sous les étoiles, saisie du nom du joueur (style jeu) ; à la validation, un email « X a fini FST ZOMBIE » avec les statistiques (temps, morts, professeurs, monstres, diamants, note, date) est envoyé.
- **Mobile** : `src/entry.js` détecte un téléphone/tablette tactile et redirige sur place vers `/tel` (page « version mobile bientôt disponible », `src/ui/telPage.js` + copie statique `public/tel/index.html`). `?desktop=1` ignore la détection.
- La saisie dans un champ texte n'est plus interceptée par les raccourcis du jeu.

## v14.1 — Musique
- Le thème du boss démarre dès l'écran « Stage N/9 » : tous les thèmes sont téléchargés en arrière-plan dès que la musique de l'accueil est prête (`audio.preload`), 1 s de silence est placée avant l'écran du stage (la musique de l'écran « Stage terminé » s'arrête après ~1 s), puis le nouveau thème démarre immédiatement (fondu rapide). Le premier stage démarre aussi tout de suite.
- Accueil : la musique tente de se lancer avec le son dès la fin du chargement ; si le navigateur refuse (politique d'autoplay), elle joue en sourdine et le son est activé au moindre clic/touche (ou dès que le navigateur l'autorise).

## v14.2
- Accueil : à la fin du chargement, le bouton « Entrer dans le jeu » apparaît ; au clic (Entrée marche aussi), la page d'accueil s'affiche et la musique `lobby.mp3` démarre (le clic autorise le son dans le navigateur).
- Écran de crédits : la barre de défilement au milieu de l'écran est supprimée.
