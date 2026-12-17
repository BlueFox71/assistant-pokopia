// Relève, pour chacun des cinq thèmes de tendance du DLC Déclic Déco, les accessoires, les
// objets et les papiers peints qui le font gagner aux séances photo de Starmilly.
//
//   node scripts/importer-serebii-tendances.mjs                    télécharge, compare, n'écrit rien
//   node scripts/importer-serebii-tendances.mjs --ecrire           écrit src/data/tendances.json et les vignettes
//   node scripts/importer-serebii-tendances.mjs --local <dossier>  part de pages déjà téléchargées
//                                                                  (<thème>.html, objets-pokekalos.html)
//
// Serebii tient une page par thème (`trend/<thème>.shtml`). Chacune range ce qui compte en
// sections « List of … that fit … » : accessoires, cadres, autocollants, expressions,
// objets, papiers peints, peintures, motifs. On n'en garde que trois (accessoires, objets,
// papiers peints), les seules que la page Tendances montre pour l'instant. Les listes
// donnent l'objet SANS peinture ni motif : repeint, un objet peut entrer dans un thème de
// plus, jamais en sortir.
//
// Chaque entrée est rattachée à nos données, dans cet ordre :
//   • un objet du catalogue (objets.json, objets-complement.json) → sa fiche ;
//   • une méthode de fabrication sans objet (papiers peints surtout, methodes.json) ;
//   • sinon, « hors catalogue » : les accessoires, et les éléments de décor naturels
//     (rochers, haies, herbes hautes) que le catalogue n'a jamais repris. Leur nom français
//     vient du listing de Pokékalos, leur vignette de Serebii, gardée dans
//     src/data/sprites/tendances/ en webp de 72 px (conversion par ffmpeg).
// L'appariement se fait sur la clé de sprite de Serebii, puis sur le nom anglais : les deux
// sites n'écrivent pas toujours la casse de la même façon (« Poké Ball Chest »).
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const BASE = 'https://www.serebii.net/pokemonpokopia'
const URL_POKEKALOS = 'https://www.pokekalos.fr/jeux/switch2/pokopia/objets.html'
const DONNEES = new URL('../src/data/', import.meta.url)
const FICHIER = new URL('tendances.json', DONNEES)
const SPRITES = new URL('sprites/tendances/', DONNEES)

const args = process.argv.slice(2)
const ecrire = args.includes('--ecrire')
const dossierLocal = args.includes('--local') ? args[args.indexOf('--local') + 1] : null

/** Les cinq thèmes, dans l'ordre de Starmilly, avec leur nom en jeu. */
const THEMES = [
  { cle: 'cool', en: 'Cool', fr: 'Charisme' },
  { cle: 'beautiful', en: 'Beautiful', fr: 'Beauté' },
  { cle: 'cute', en: 'Cute', fr: 'Mignon' },
  { cle: 'clever', en: 'Clever', fr: 'Intelligence' },
  { cle: 'tough', en: 'Tough', fr: 'Robustesse' },
]

/** Section de Serebii -> colonne de la page. */
const SECTIONS = { Accessories: 'accessoires', items: 'objets', wallpapers: 'papiersPeints' }

const decoder = (s) =>
  s
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&eacute;/g, 'é')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

/** Clé de comparaison : « Familiar hat 1 » et « familiar hat #1 » se rejoignent. */
const cle = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')

/** Nom de fichier sûr pour une vignette : Serebii garde l'apostrophe (« chef'sspecialhat »). */
const fichierSprite = (sprite) => sprite.replace(/[^a-z0-9()\-]/gi, '')

async function telecharger(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!r.ok) throw new Error(`${url} : HTTP ${r.status}`)
  return r
}

async function page(nomLocal, url) {
  if (dossierLocal) return fs.readFileSync(path.join(dossierLocal, nomLocal), 'latin1')
  return Buffer.from(await (await telecharger(url)).arrayBuffer()).toString('latin1')
}

// ── Nos données ──────────────────────────────────────────────────────────────────────────

const lire = (f) => JSON.parse(fs.readFileSync(new URL(f, DONNEES), 'utf8'))
const catalogue = [...lire('objets.json'), ...lire('objets-complement.json').objets]
const methodes = lire('methodes.json').methodes.filter((m) => !m.objet)

const objetParSprite = new Map(catalogue.map((o) => [o.sprite, o.en]))
const objetParCle = new Map(catalogue.map((o) => [cle(o.en), o.en]))
const methodeParSprite = new Map(methodes.map((m) => [m.sprite, m.en]))
const methodeParCle = new Map(methodes.map((m) => [cle(m.en), m.en]))

// ── Pokékalos : les noms français de ce qui n'est pas chez nous ─────────────────────────

const htmlPokekalos = dossierLocal
  ? fs.readFileSync(path.join(dossierLocal, 'objets-pokekalos.html'), 'utf8')
  : await (await telecharger(URL_POKEKALOS)).text()
const frPokekalos = new Map()
for (const m of htmlPokekalos.matchAll(/data-name-en="([^"]*)"[\s\S]{0,700}?habitat-area-name">([^<]+)</gi)) {
  const k = cle(decoder(m[1]))
  if (k && !frPokekalos.has(k)) frPokekalos.set(k, decoder(m[2]).replace(/\s*♪$/, ''))
}
if (!frPokekalos.size) throw new Error('Pokékalos : aucune entrée lue, le listing a changé de forme')

/**
 * Pokékalos ne liste que le nom de base des variantes : « Adorable hedge », pas « Adorable
 * hedge (blue) ». On reprend alors son nom et on traduit nous-mêmes le suffixe — d'où
 * `frReleve: false`. L'adjectif reste au masculin : l'accorder demanderait le genre du
 * nom, que rien ne donne. Un nom introuvable reste `null` et la page montre l'anglais.
 */
const SUFFIXES = {
  outdoor: 'extérieur',
  outdoors: 'extérieur',
  blue: 'bleu',
  red: 'rouge',
  pink: 'rose',
  white: 'blanc',
  purple: 'violet',
  orange: 'orange',
  yellow: 'jaune',
  green: 'vert',
}
function nomFrancais(en) {
  const releve = frPokekalos.get(cle(en))
  if (releve) return { fr: releve, frReleve: true }
  const m = en.match(/^(.*?)\s*\((\w+)\)$/)
  const base = m && frPokekalos.get(cle(m[1]))
  const suffixe = m && SUFFIXES[m[2].toLowerCase()]
  if (base && suffixe) return { fr: `${base} (${suffixe})`, frReleve: false }
  return { fr: null, frReleve: false }
}

// ── Serebii ──────────────────────────────────────────────────────────────────────────────

/** Les entrées d'une section : chaque image porte son nom en `alt`, ce qui les apparie. */
function entreesDe(section) {
  const vues = new Map()
  for (const m of section.matchAll(/<img src="\/pokemonpokopia\/items\/([^"]+)\.png"[^>]*alt="([^"]*)"/g)) {
    const sprite = decoder(m[1])
    if (!vues.has(sprite)) vues.set(sprite, decoder(m[2]))
  }
  return [...vues].map(([sprite, en]) => ({ sprite, en }))
}

const horsCatalogue = new Map() // sprite -> { en, fr, sprite }
const sansFrancais = new Set()
const themes = []

for (const theme of THEMES) {
  const html = await page(`${theme.cle}.html`, `${BASE}/trend/${theme.cle}.shtml`)
  const colonnes = { accessoires: [], objets: [], papiersPeints: [] }
  for (const morceau of html.split('List of ').slice(1)) {
    const titre = morceau.match(/^(\w+) that fits? /)
    const colonne = titre && SECTIONS[titre[1]]
    if (!colonne) continue
    for (const { sprite, en } of entreesDe(morceau)) {
      const objet = objetParSprite.get(sprite) || objetParCle.get(cle(en))
      // Un accessoire n'est jamais un meuble : il reste hors catalogue même si un objet
      // porte un nom voisin.
      if (objet && colonne !== 'accessoires') {
        colonnes[colonne].push({ type: 'objet', en: objet })
        continue
      }
      const methode = methodeParSprite.get(sprite) || methodeParCle.get(cle(en))
      if (methode && colonne !== 'accessoires') {
        colonnes[colonne].push({ type: 'methode', en: methode })
        continue
      }
      const { fr, frReleve } = nomFrancais(en)
      if (!fr) sansFrancais.add(en)
      const fichier = fichierSprite(sprite)
      horsCatalogue.set(fichier, { sprite: fichier, source: sprite })
      colonnes[colonne].push({ type: 'autre', en, fr, frReleve, sprite: fichier })
    }
  }
  if (!colonnes.accessoires.length || !colonnes.objets.length) {
    throw new Error(`${theme.cle} : section vide, la page a changé de forme`)
  }
  themes.push({ ...theme, ...colonnes })
}

// ── Bilan ────────────────────────────────────────────────────────────────────────────────

for (const t of themes) {
  const compte = (l) => `${l.length} (${l.filter((e) => e.type === 'autre').length} hors catalogue)`
  console.log(
    `${t.fr.padEnd(13)} accessoires ${compte(t.accessoires)}, objets ${compte(t.objets)}, papiers peints ${compte(t.papiersPeints)}`,
  )
}
if (sansFrancais.size) console.log(`\nsans nom français chez Pokékalos (${sansFrancais.size}) : ${[...sansFrancais].join(', ')}`)

const sortie = {
  _lisezMoi:
    "Ce qui fait gagner chacun des cinq thèmes de tendance (DLC Déclic Déco), sans peinture ni motif. Produit par scripts/importer-serebii-tendances.mjs : ne pas éditer à la main. `type` dit où trouver l'entrée : « objet » au catalogue, « methode » dans methodes.json, « autre » nulle part ailleurs (accessoires, décor naturel), avec alors son nom français relevé chez Pokékalos et sa vignette dans sprites/tendances/.",
  _source: `${BASE}/trends.shtml ; noms français : ${URL_POKEKALOS}`,
  themes,
}

const avant = fs.existsSync(FICHIER) ? fs.readFileSync(FICHIER, 'utf8') : ''
const apres = JSON.stringify(sortie, null, 1) + '\n'
console.log(avant === apres ? '\ntendances.json : inchangé' : '\ntendances.json : à mettre à jour')

if (!ecrire) {
  console.log('Rien écrit. Relancer avec --ecrire pour appliquer.')
  process.exit(0)
}

fs.writeFileSync(FICHIER, apres)

// Les vignettes manquantes : PNG de Serebii, ramené en webp de 72 px centré sur fond
// transparent, comme les autres sprites de l'app.
fs.mkdirSync(SPRITES, { recursive: true })
let ajoutees = 0
for (const { sprite, source } of horsCatalogue.values()) {
  const webp = new URL(`${sprite}.webp`, SPRITES)
  if (fs.existsSync(webp)) continue
  const png = new URL(`${sprite}.png`, SPRITES)
  try {
    const r = await telecharger(`${BASE}/items/${encodeURIComponent(source).replace(/%28/g, '(').replace(/%29/g, ')')}.png`)
    fs.writeFileSync(png, Buffer.from(await r.arrayBuffer()))
  } catch (e) {
    console.log(`vignette manquante : ${source} (${e.message})`)
    continue
  }
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-y', '-i', fileURLToPathSafe(png),
    '-vf', 'scale=72:72:force_original_aspect_ratio=decrease,pad=72:72:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=rgba',
    '-quality', '90', fileURLToPathSafe(webp),
  ])
  fs.unlinkSync(png)
  ajoutees += 1
}
console.log(`src/data/tendances.json écrit, ${ajoutees} vignette(s) ajoutée(s) dans sprites/tendances/.`)

function fileURLToPathSafe(u) {
  return decodeURIComponent(u.pathname).replace(/^\/([A-Za-z]:)/, '$1')
}
