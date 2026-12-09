// Relève d'où vient chaque objet du catalogue : jeu de base, DLC 1, DLC 2, ou événement.
//
//   node scripts/importer-origines.mjs                    télécharge, compare, n'écrit rien
//   node scripts/importer-origines.mjs --ecrire           applique à src/data/origines.json
//   node scripts/importer-origines.mjs --local <dossier>  part de pages déjà téléchargées
//                                                         (bubblybasin.shtml, dazzlingdecorations.shtml,
//                                                         kalos-objets.html)
//
// Trois sources, par ordre d'autorité :
//   1. src/data/evenements.json — un objet introduit par un événement est un objet
//      d'événement, quoi qu'en disent les autres listes (Pokékalos range plusieurs objets
//      d'événement dans sa section DLC 2) ;
//   2. les pages Serebii de chaque partie du Pass d'extension (`expansionpass/<partie>.shtml`),
//      qui listent tout ce qu'elle apporte, objets gratuits compris (la Confiture de
//      Queulorior, l'Étagère industrielle…) ;
//   3. les sections de la liste d'objets de Pokékalos (Jeu de base, DLC 1, DLC 2, Objets
//      d'événement), pour ce que Serebii ne liste pas.
// Ce qu'aucune ne range ailleurs est du jeu de base : le fichier ne retient que les autres.
import fs from 'node:fs'
import path from 'node:path'

const BASE = 'https://www.serebii.net/pokemonpokopia/expansionpass'
const KALOS_OBJETS = 'https://www.pokekalos.fr/jeux/switch2/pokopia/objets.html'
const DONNEES = new URL('../src/data/', import.meta.url)
const FICHIER = new URL('origines.json', DONNEES)

/** Les parties du Pass d'extension, dans l'ordre de sortie. */
const PARTIES = [
  { cle: 'dlc1', page: 'bubblybasin.shtml' },
  { cle: 'dlc2', page: 'dazzlingdecorations.shtml' },
]
const SECTIONS_KALOS = { 'section-dlc1': 'dlc1', 'section-dlc2': 'dlc2', 'section-evenement': 'evenement' }

const args = process.argv.slice(2)
const ecrire = args.includes('--ecrire')
const dossierLocal = args.includes('--local') ? args[args.indexOf('--local') + 1] : null

/** « Poké Ball sofa » et « Poke Ball Sofa » : les sources n'écrivent pas les noms pareil. */
const reduire = (nom) =>
  nom.replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').replace(/&eacute;/g, 'é')
    .toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')

async function charger(url, fichier, encodage = 'utf8') {
  if (dossierLocal) return fs.readFileSync(path.join(dossierLocal, fichier), encodage)
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!r.ok) throw new Error(`${url} : HTTP ${r.status}`)
  return encodage === 'latin1' ? Buffer.from(await r.arrayBuffer()).toString('latin1') : r.text()
}

const lire = (f) => JSON.parse(fs.readFileSync(new URL(f, DONNEES), 'utf8'))
// Le catalogue, et ce que la page Objets montre en plus : les méthodes de fabrication sans
// objet au catalogue (blocs, murs, sols…, cf. src/data/methodes.js).
const catalogue = [...lire('objets.json'), ...lire('objets-complement.json').objets]
const fabriques = lire('methodes.json').methodes.filter((m) => !m.objet)
const evenementiels = new Set(lire('evenements.json').evenements.flatMap((e) => e.objets))

/* ---------- Serebii : une table d'objets par partie ---------- */
const parSerebii = new Map()
for (const { cle, page } of PARTIES) {
  const html = await charger(`${BASE}/${page}`, page, 'latin1')
  const noms = [...html.matchAll(/<tr><td class="cen"><a href="\/pokemonpokopia\/items\/[^"]+"><img[^>]*><\/a><\/td><td class="cen"><a[^>]*><u>([^<]+)<\/u>/g)]
  if (!noms.length) throw new Error(`aucun objet lu dans ${page}`)
  console.log(`${cle} : ${noms.length} objets chez Serebii`)
  for (const [, nom] of noms) if (!parSerebii.has(reduire(nom))) parSerebii.set(reduire(nom), cle)
}

/* ---------- Pokékalos : une section par partie ---------- */
const kalos = await charger(KALOS_OBJETS, 'kalos-objets.html')
const parKalos = new Map()
for (const partie of kalos.split(/<details[^>]*id="/).slice(1)) {
  const cle = SECTIONS_KALOS[partie.slice(0, partie.indexOf('"'))]
  if (!cle) continue
  for (const [, en] of partie.matchAll(/data-name-en="([^"]+)"/g))
    if (!parKalos.has(reduire(en))) parKalos.set(reduire(en), cle)
}

/* ---------- le classement ---------- */
const objets = {}
for (const o of [...catalogue, ...fabriques]) {
  const r = reduire(o.en)
  const origine = evenementiels.has(o.en) ? 'evenement' : parSerebii.get(r) || parKalos.get(r)
  if (origine) objets[o.en] = origine
}
const trie = Object.fromEntries(Object.keys(objets).sort().map((n) => [n, objets[n]]))

const compte = { jeu: catalogue.length + fabriques.length - Object.keys(trie).length }
for (const v of Object.values(trie)) compte[v] = (compte[v] || 0) + 1
console.log('\nrépartition :', JSON.stringify(compte))

const avant = fs.existsSync(FICHIER) ? JSON.parse(fs.readFileSync(FICHIER, 'utf8')).objets : {}
const changes = [...new Set([...Object.keys(avant), ...Object.keys(trie)])]
  .filter((n) => avant[n] !== trie[n])
  .map((n) => `  ${n} : ${avant[n] || 'jeu'} → ${trie[n] || 'jeu'}`)
console.log(`changements (${changes.length})${changes.length ? ' :\n' + changes.slice(0, 40).join('\n') : ''}`)

if (!ecrire) console.log('\nRien écrit. Relancer avec --ecrire pour appliquer.')
else {
  const sortie = {
    _lisezMoi:
      "D'où vient chaque objet du catalogue (méthodes de fabrication hors catalogue comprises) : `dlc1` (Fonds Bulleux), `dlc2` (Déclic Déco) ou `evenement`. Un objet absent est du jeu de base. Produit par scripts/importer-origines.mjs — ne pas éditer à la main.",
    _sources: {
      evenements: 'src/data/evenements.json',
      dlc: PARTIES.map((p) => `${BASE}/${p.page}`),
      repli: KALOS_OBJETS,
    },
    objets: trie,
  }
  fs.writeFileSync(FICHIER, JSON.stringify(sortie, null, 1) + '\n')
  console.log('\nsrc/data/origines.json écrit.')
}
