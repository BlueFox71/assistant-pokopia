// Relève, événement par événement, les objets qu'il a introduits dans le jeu.
//
//   node scripts/importer-serebii-evenements.mjs                    télécharge, compare, n'écrit rien
//   node scripts/importer-serebii-evenements.mjs --ecrire           applique à src/data/evenements.json
//   node scripts/importer-serebii-evenements.mjs --local <dossier>  part de pages déjà téléchargées
//
// Serebii tient une page par événement (`events/<slug>.shtml`), listées sur `events.shtml`.
// Chacune a une section « New Items in Event » : c'est elle qui fait foi. Les « Event Item
// Exchanges » n'en sont qu'un sous-ensemble, et les tables de récompenses des concours
// (corde à sauter, cache-cache) distribuent surtout des objets ordinaires — PokéMétal,
// plumes — qu'il serait faux de marquer comme événementiels.
//
// Seuls les objets de notre catalogue sont retenus : un objet absent n'a pas de fiche à
// ouvrir. Ils sont imprimés, et rangés sous `absents` pour qu'on sache ce qui manque.
import fs from 'node:fs'
import path from 'node:path'

const BASE = 'https://www.serebii.net/pokemonpokopia'
const FICHIER = new URL('../src/data/evenements.json', import.meta.url)
const OBJETS = new URL('../src/data/objets.json', import.meta.url)
const COMPLEMENT = new URL('../src/data/objets-complement.json', import.meta.url)
const POKEMON = new URL('../src/data/pokemon.json', import.meta.url)

const args = process.argv.slice(2)
const ecrire = args.includes('--ecrire')
const dossierLocal = args.includes('--local') ? args[args.indexOf('--local') + 1] : null

/**
 * Le Pokémon qui donne son nom à l'événement, en français, par slug de page. Serebii ne
 * nomme que l'événement, en anglais ; on le désigne ici par son Pokémon, comme le jeu le
 * présente. Un événement inconnu fait échouer le script plutôt que de passer sans nom.
 */
const POKEMON_FR = {
  "pumpkaboo'ssweetsurprises": 'Pitrouille',
  fetchingscalesforfeebas: 'Barpau',
  "zorua'shide-and-sneakcontest": 'Zorua',
  wishuponajirachi: 'Jirachi',
  "sableye'sgemhunt": 'Ténéfix',
  "bulbasaur'sjumpropecontest": 'Bulbizarre',
  copycatchallenge: 'Simularbre',
  moresporesforhoppip: 'Granivol',
  applestoapplin: 'Verpom',
  "delibird'sgiftswap": 'Cadoizo',
  "delibird'sgiftswappart2": 'Cadoizo',
}

/**
 * Le titre français, quand on le connaît — d'après les annonces officielles. Serebii ne
 * donne que l'anglais ; un événement absent d'ici garde son titre anglais.
 */
const NOM_FR = {
  moresporesforhoppip: 'Des aigrettes pour Granivol',
  copycatchallenge: 'Quiz avec les Pokémon',
  "bulbasaur'sjumpropecontest": 'Concours de saut à la corde',
  "sableye'sgemhunt": 'Chasse aux gemmes de Ténéfix',
  wishuponajirachi: 'Les vœux de Jirachi',
  "zorua'shide-and-sneakcontest": 'Concours de cache-cache de Zorua',
  fetchingscalesforfeebas: 'Des écailles pour Barpau',
  "pumpkaboo'ssweetsurprises": 'Les surprises sucrées de Pitrouille',
  applestoapplin: 'Des pommes pour Verpom',
  "delibird'sgiftswap": 'Les cadeaux de Cadoizo',
}

const MOIS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
]

const texte = (html) =>
  html
    .replace(/<br\s*\/?>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&eacute;/g, 'é')
    .replace(/&#39;|&apos;|&rsquo;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()

const charger = async (page) => {
  if (dossierLocal) return fs.readFileSync(path.join(dossierLocal, page.replace(/\//g, '_')), 'latin1')
  const r = await fetch(`${BASE}/${page}`, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!r.ok) throw new Error(`${page} : HTTP ${r.status}`)
  return r.text()
}

/**
 * Les périodes d'un événement, en dates ISO. Serebii les écrit de bien des façons :
 *   « October 17th - November 1st 2026 »          une période, l'année à la fin
 *   « July 19th - 27th 2026 »                      le mois de fin sous-entendu
 *   « April 19th - 26th 2026 September 20th - 28th 2026 »   deux périodes
 *   « April 1st 2026 »                             un seul jour
 *   « December 26th - January 10th 2026 »          à cheval sur deux années : l'année
 *                                                  écrite est celle du début, la fin passe
 *                                                  à la suivante quand son mois recule.
 */
function periodes(duree) {
  const d = duree.toLowerCase()
  const mois = MOIS.join('|')
  const motif = new RegExp(
    `(${mois}) (\\d+)\\w*(?:,? (20\\d\\d))?(?: - (?:(${mois}) )?(\\d+)\\w*(?:,? (20\\d\\d))?)?`,
    'g',
  )
  const iso = (annee, m, j) => `${annee}-${String(MOIS.indexOf(m) + 1).padStart(2, '0')}-${j.padStart(2, '0')}`
  const sortie = []
  for (const r of d.matchAll(motif)) {
    const [, m1, j1, a1, m2, j2, a2] = r
    // L'année manquante est la prochaine écrite plus loin dans la chaîne.
    const suite = d.slice(r.index).match(/\b(20\d\d)\b/)
    const annee = Number(a1 || suite?.[1])
    if (!annee) throw new Error(`durée sans année : « ${duree} »`)
    const debut = iso(annee, m1, j1)
    if (!j2) {
      sortie.push({ debut, fin: debut })
      continue
    }
    const mFin = m2 || m1
    const anneeFin = MOIS.indexOf(mFin) < MOIS.indexOf(m1) ? annee + 1 : annee
    sortie.push({ debut, fin: iso(a2 && a2 !== String(annee) ? Number(a2) : anneeFin, mFin, j2) })
  }
  if (!sortie.length) throw new Error(`durée illisible : « ${duree} »`)
  return sortie
}

const reduire = (nom) => nom.toLowerCase().replace(/[^a-z0-9]/g, '')
const catalogue = [
  ...JSON.parse(fs.readFileSync(OBJETS, 'utf8')),
  ...JSON.parse(fs.readFileSync(COMPLEMENT, 'utf8')).objets,
]
const parNomReduit = new Map(catalogue.map((o) => [reduire(o.en), o.en]))
const pokemon = JSON.parse(fs.readFileSync(POKEMON, 'utf8'))
const pokemonParNomReduit = new Map(pokemon.map((p) => [reduire(p.en), p.en]))
const pokemonParSprite = new Map(pokemon.map((p) => [p.sprite, p.en]))

const index = await charger('events.shtml')
const lignes = [...index.matchAll(/<tr>([\s\S]*?)<\/tr>/gi)]
  .map((m) => m[1])
  .filter((l) => /events\/[^"]+\.shtml/.test(l))

const evenements = []
for (const ligne of lignes) {
  const slug = ligne.match(/events\/([^"]+)\.shtml/)[1]
  const cellules = [...ligne.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => texte(m[1]))
  const [nom, duree] = cellules.filter(Boolean).slice(-2)
  if (!POKEMON_FR[slug]) throw new Error(`événement sans Pokémon dans POKEMON_FR : ${slug} (${nom})`)

  const page = await charger(`events/${slug}.shtml`)
  const sections = page.split(/<h2>/i)

  // Les Pokémon que l'événement fait arriver. Un concours (corde à sauter, cache-cache)
  // n'en amène aucun : on garde alors le Pokémon qui lui donne son nom.
  const sectionPokemon = sections.find((s) => /^New Pok.mon in Event/i.test(texte(s)))
  const nouveaux = []
  for (const m of sectionPokemon ? sectionPokemon.matchAll(/small\/([^".]+)\.png"\s+alt="([^"]+) Image"/gi) : []) {
    const [, sprite, nomEn] = m
    const notre = pokemonParNomReduit.get(reduire(texte(nomEn))) || pokemonParSprite.get(sprite)
    if (!notre) throw new Error(`${slug} : Pokémon inconnu « ${nomEn} » (${sprite})`)
    if (!nouveaux.includes(notre)) nouveaux.push(notre)
  }

  const section = sections.find((s) => /^New Items in Event/i.test(texte(s)))
  const noms = section
    ? [...new Set([...section.matchAll(/items\/[^"]+\.shtml"><u>([^<]+)<\/u>/gi)].map((m) => texte(m[1])))]
    : []

  const objets = []
  const absents = []
  // « Prism scale (outdoors) » : une variante que notre catalogue ne distingue pas retombe
  // sur l'objet de base.
  for (const n of noms) {
    const notre = parNomReduit.get(reduire(n)) || parNomReduit.get(reduire(n.replace(/\(.*\)/, '')))
    if (!notre) absents.push(n)
    else if (!objets.includes(notre)) objets.push(notre)
  }
  const dates = periodes(duree)
  evenements.push({
    slug,
    en: nom,
    ...(NOM_FR[slug] && { fr: NOM_FR[slug] }),
    pokemon: POKEMON_FR[slug],
    nouveaux,
    debut: dates[0].debut,
    periodes: dates,
    objets,
    absents,
  })
}

/**
 * Les événements que Serebii coupe en plusieurs pages mais qui n'en font qu'un pour le
 * joueur : la partie 2 rejoint la première — ses périodes, Pokémon et objets s'ajoutent.
 */
const FUSIONS = { "delibird'sgiftswappart2": "delibird'sgiftswap" }

for (const [partie, cible] of Object.entries(FUSIONS)) {
  const i = evenements.findIndex((e) => e.slug === partie)
  const dest = evenements.find((e) => e.slug === cible)
  if (i < 0 || !dest) throw new Error(`fusion impossible : ${partie} → ${cible}`)
  const [src] = evenements.splice(i, 1)
  const union = (a, b) => [...new Set([...a, ...b])]
  dest.periodes = [...dest.periodes, ...src.periodes].sort((a, b) => a.debut.localeCompare(b.debut))
  dest.debut = dest.periodes[0].debut
  dest.nouveaux = union(dest.nouveaux, src.nouveaux)
  dest.objets = union(dest.objets, src.objets)
  dest.absents = union(dest.absents, src.absents)
}

evenements.sort((a, b) => b.debut.localeCompare(a.debut))

for (const e of evenements) {
  console.log(`${e.periodes.map((p) => `${p.debut}→${p.fin}`).join(' + ').padEnd(24)} ${e.pokemon.padEnd(11)} ${e.objets.length} objets, Pokémon : ${e.nouveaux.join(', ') || '—'}${e.absents.length ? `, ${e.absents.length} absents du catalogue` : ''}`)
  for (const n of e.absents) console.log(`      absent : ${n}`)
}

const sortie = {
  _lisezMoi:
    "Chaque événement d'après sa page Serebii : `periodes` (dates de début et de fin, un événement peut revenir), `nouveaux` (section « New Pokémon in Event », noms anglais de pokemon.json), `objets` (section « New Items in Event », ceux de notre catalogue seulement ; `absents` dit ce qui manque). `debut` reprend le premier jour. Produit par scripts/importer-serebii-evenements.mjs — ne pas éditer à la main.",
  _source: `${BASE}/events.shtml`,
  evenements,
}

if (ecrire) {
  fs.writeFileSync(FICHIER, JSON.stringify(sortie, null, 1) + '\n')
  console.log(`\nécrit : ${evenements.length} événements dans src/data/evenements.json`)
} else console.log('\n(rien d’écrit — relancer avec --ecrire)')
