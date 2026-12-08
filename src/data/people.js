/**
 * ============================================================================================
 *  NOMS DES PERSONNAGES — SEUL FICHIER À MODIFIER pour renommer un professeur ou le doyen.
 * ============================================================================================
 *  Tout le jeu (étiquettes 3D, barre de vie du boss, dialogues, cinématique de fin, boutique,
 *  guide, crédits…) lit ses noms ici. Changez une valeur, et elle change partout.
 *
 *  ⚠ Les CLÉS de BOSS_NAMES (à gauche) sont des identifiants internes : ne les changez pas.
 *    Elles servent de nom de fichier pour la musique (public/osts/<clé>.mp3), de clé dans
 *    public/config.json, et d'apparence (mobs.js / finale.js). Seule la VALEUR (à droite)
 *    est le nom affiché.
 */

/** Les 9 professeurs-boss : identifiant interne → nom affiché. (Ordre des stages dans enemies.js) */
// export const BOSS_NAMES = {
//   Tal7a: 'Tal7a',
//   Polfan: 'Polfan',
//   Po3iyad: 'Po3iyad',
//   Shipani: 'Shipani',
//   '3apod': '3apod',
//   '9ash9ashi': '9ash9ashi',
//   L7arti: 'L7arti',
//   Pnmkhlof: 'Pnmkhlof',
//   Nasserdine: 'Nasserdine',
// };
// export const BOSS_NAMES = {
//   Tal7a: 'A7LAT',
//   Polfan: 'NAFLOP',
//   Po3iyad: 'DAYI3OP',
//   Shipani: 'INAPIHS',
//   '3apod': 'DOPA3',
//   '9ash9ashi': 'IHSA9HSA9',
//   L7arti: 'ITRA7L',
//   Pnmkhlof: 'FOLHKMNP',
//   Nasserdine: 'ENIDRESSAN',
// };
export const BOSS_NAMES = {
  Tal7a: 'Analyse 2',
  Polfan: 'Réactivité chimique ',
  Po3iyad: 'Thermodynamique',
  Shipani: 'Electrostatique',
  '3apod': 'Circuits électriques',
  '9ash9ashi': 'Algèbre 2',
  L7arti: 'Analyse 3',
  Pnmkhlof: 'Bases de données',
  Nasserdine: 'Sécurité des réseaux',
};

/** Le professeur épargné : vendeur de la Buvette des profs. */
export const TOFI = { name: 'NORO' };

/** Le Doyen de la FST. */
export const DEAN = { title: 'Le Doyen', name: 'Rivaldo YEAGER' };

// ---- dérivés (ne pas modifier) ----------------------------------------------------------------
/** nom affiché d'un boss à partir de son identifiant interne */
export const bossName = (id) => BOSS_NAMES[id] ?? id;
/** « Le Doyen — Abdelmajid FARCHI » : titre affiché dans les dialogues */
export const DEAN_LABEL = `${DEAN.title} — ${DEAN.name}`;
