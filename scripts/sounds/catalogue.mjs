/*
 * What the sound collection takes from soundcn, and how it files it.
 *
 * Only Kenney packs are taken, each one checked against its licence (the
 * License.txt the pack ships, or its page on kenney.nl, checked by hand on
 * 3 December 2026). Everything else in soundcn is left out; the World of
 * Warcraft folder is named here only to be refused.
 */

/** Kenney packs, by their folder in soundcn's assets/. */
export const KENNEY_PACKS = {
  "kenney_casino-audio": {
    id: "casino-audio",
    name: "Casino Audio",
    url: "https://kenney.nl/assets/casino-audio",
    evidence: "kenney.nl: CC0 License",
  },
  "kenney_digital-audio": {
    id: "digital-audio",
    name: "Digital Audio",
    url: "https://kenney.nl/assets/digital-audio",
    evidence: "License.txt in the pack, and kenney.nl: CC0 License",
  },
  "kenney_impact-sounds": {
    id: "impact-sounds",
    name: "Impact Sounds",
    url: "https://kenney.nl/assets/impact-sounds",
    evidence: "kenney.nl: CC0 License",
  },
  "kenney_interface-sounds": {
    id: "interface-sounds",
    name: "Interface Sounds",
    url: "https://kenney.nl/assets/interface-sounds",
    evidence: "License.txt in the pack, and kenney.nl: CC0 License",
  },
  "kenney_music-jingles": {
    id: "music-jingles",
    name: "Music Jingles",
    url: "https://kenney.nl/assets/music-jingles",
    evidence: "kenney.nl: CC0 License",
  },
  "kenney_rpg-audio": {
    id: "rpg-audio",
    name: "RPG Audio",
    url: "https://kenney.nl/assets/rpg-audio",
    evidence: "kenney.nl: CC0 License",
  },
  "kenney_sci-fi-sounds": {
    id: "sci-fi-sounds",
    name: "Sci-fi Sounds",
    url: "https://kenney.nl/assets/sci-fi-sounds",
    evidence: "kenney.nl: CC0 License",
  },
  "kenney_voiceover-pack": {
    id: "voiceover-pack",
    name: "Voiceover Pack",
    url: "https://kenney.nl/assets/voiceover-pack",
    evidence: "kenney.nl: CC0 License",
  },
  "kenney_voiceover-pack-fighter": {
    id: "voiceover-pack-fighter",
    name: "Voiceover Pack: Fighter",
    url: "https://kenney.nl/assets/voiceover-pack-fighter",
    evidence: "License.txt in the pack, and kenney.nl: CC0 License",
  },
};

/**
 * Folders that are never imported, whatever their metadata says. `wow` holds
 * World of Warcraft sounds: property of Blizzard Entertainment, not free.
 */
export const EXCLUDED_FOLDERS = {
  wow: "World of Warcraft sounds, property of Blizzard Entertainment, Inc.: not CC0, not free to redistribute",
};

/** Words in soundcn's metadata that mark a non-Kenney sound: refused even inside a Kenney folder. */
export const REFUSED_MARKERS = /warcraft|blizzard|wowhead/i;

/** Categories of the page, in display order: id, English, French. */
export const CATEGORIES = [
  ["ui", "Interface", "Interface"],
  ["arcade", "Arcade", "Arcade"],
  ["impacts", "Impacts", "Impacts"],
  ["footsteps", "Footsteps", "Pas"],
  ["objects", "Objects", "Objets"],
  ["tabletop", "Cards and dice", "Cartes et dés"],
  ["scifi", "Sci-fi", "Science-fiction"],
  ["ambience", "Ambience", "Ambiance"],
  ["jingles", "Jingles", "Jingles"],
  ["voice", "Voice", "Voix"],
];

/** The category of one sound, from its pack and its name. */
export function categoryOf(packId, name) {
  if (/^footstep/.test(name)) return "footsteps";
  switch (packId) {
    case "interface-sounds":
      return "ui";
    case "digital-audio":
      return "arcade";
    case "impact-sounds":
      return "impacts";
    case "rpg-audio":
      return "objects";
    case "casino-audio":
      return "tabletop";
    case "sci-fi-sounds":
      return /^(space-engine|engine-circular|thruster|force-field|computer-noise)/.test(name) ? "ambience" : "scifi";
    case "music-jingles":
      return "jingles";
    case "voiceover-pack":
    case "voiceover-pack-fighter":
      return "voice";
    default:
      throw new Error(`no category for ${packId}/${name}`);
  }
}

/*
 * French words for the English words of sound names and keywords, so the
 * search answers in both languages ("porte" finds "door"). One line per word.
 */
const LINES = `
click: clic, cliquer
tap: tape, toucher
button: bouton
press: appuyer, presser
select: sélection, sélectionner, choisir
selection: sélection
confirm: confirmer, valider
confirmation: confirmation, validation
success: succès, réussite
error: erreur
warning: avertissement, alerte
alert: alerte
notification: notification
open: ouvrir, ouverture
close: fermer, fermeture
back: retour
drop: lâcher, déposer, goutte
toggle: bascule, interrupteur
switch: interrupteur, commutateur
scroll: défiler, défilement
glass: verre
glitch: bug, parasite
maximize: agrandir
minimize: réduire
question: question
pluck: pincement, pincer
scratch: grattement, gratter
tick: tic, coche
bong: gong
menu: menu
modal: fenêtre, modale
window: fenêtre
input: saisie
hover: survol
pop: pop, bulle
chime: carillon
ding: ding
bell: cloche
laser: laser
power: puissance, énergie
up: haut, monter
down: bas, descendre
high: aigu, haut
low: grave, bas
zap: zap, décharge
tone: ton, tonalité
phaser: phaser
jump: saut, sauter
trash: poubelle, déchet
space: espace, spatial
impact: impact, choc
hit: coup, frapper
punch: coup de poing, poing
metal: métal, métallique
metallic: métallique
wood: bois
plank: planche
plate: plaque, assiette
tin: étain, boîte
soft: doux, mou
heavy: lourd
light: léger
medium: moyen
mining: minage, pioche
generic: générique
footstep: pas, marcher
step: étape
walk: marche, marcher
carpet: tapis, moquette
concrete: béton
grass: herbe
snow: neige
book: livre
flip: feuilleter, tourner
place: poser, placer
door: porte
creak: grincement, grincer
cloth: tissu, étoffe
belt: ceinture
knife: couteau
slice: trancher, découper
chop: hacher, couper
coins: pièces, monnaie
coin: pièce, monnaie
leather: cuir
latch: loquet
pot: marmite, casserole
handle: manipuler, prendre
draw: dégainer, tirer
sheath: fourreau
card: carte
cards: cartes
shuffle: mélanger, battre
slide: glisser
fan: éventail
deal: distribuer
chip: jeton
chips: jetons
stack: pile, empiler
collide: heurter, collision
dice: dés
die: dé
throw: lancer, jeter
shake: secouer
grab: saisir, attraper
pack: paquet
computer: ordinateur
noise: bruit
engine: moteur
circular: circulaire
force: force
field: champ, bouclier
explosion: explosion
crunch: craquement
thruster: propulseur, réacteur
fire: feu, tir
slime: gluant, visqueux
spaceship: vaisseau spatial
weapon: arme
shoot: tirer
jingle: jingle, générique
jingles: jingles
victory: victoire
win: gagner, victoire
lose: perdre, défaite
defeat: défaite
fanfare: fanfare
achievement: exploit, accomplissement
reward: récompense
celebration: fête, célébration
steel: acier, steelpan
sax: saxophone
saxophone: saxophone
pizzicato: pizzicato, cordes
strings: cordes
nes: rétro, nes
retro: rétro
voice: voix
voiceover: voix off
male: homme, masculin
female: femme, féminin
fighter: combattant, combat
ready: prêt
go: partez, go
round: manche, round
final: finale
game: jeu
over: fin
level: niveau
congratulations: félicitations
correct: correct, juste
wrong: faux, erreur
hurry: vite, dépêche
mission: mission
completed: terminée, accomplie
failed: échouée, ratée
objective: objectif
achieved: atteint
highscore: record, meilleur score
time: temps
set: prêts
tie: égalité
backup: renfort
cover: couvrir
medic: médecin, soigneur
reloading: rechargement
sniper: tireur d'élite
target: cible
destroyed: détruit
engaged: engagé
watch: surveiller
call: appel
ambient: ambiance, ambiant
ambience: ambiance
loop: boucle
hum: bourdonnement
drone: bourdon, nappe
rumble: grondement
whoosh: souffle
feedback: retour
positive: positif
negative: négatif
short: court
quick: rapide
subtle: subtil, discret
navigation: navigation
transition: transition
progress: progression
complete: terminé
start: début, démarrer
end: fin
count: compte, décompte
countdown: compte à rebours
number: nombre, chiffre
digital: numérique
futuristic: futuriste
sci: science-fiction, sf
combat: combat
war: guerre
military: militaire
interface: interface
ui: interface
8bit: 8 bits, chiptune
`;

/** English word → French words. */
export const LEXICON_FR = new Map(
  LINES.trim()
    .split("\n")
    .map((line) => {
      const [en, fr] = line.split(":");
      return [en.trim(), fr.split(",").map((w) => w.trim()).filter(Boolean)];
    }),
);
