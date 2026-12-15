// Relève la taille de chaque Pokémon : « grand » (2×2 cases) ou « normal » (1 case).
//
//   node scripts/importer-tailles.mjs            télécharge, compare, n'écrit rien
//   node scripts/importer-tailles.mjs --ecrire   applique à src/data/tailles.json
//   node scripts/importer-tailles.mjs --local <data.json>
//
// Aucune source officielle ne publie cette taille. La seule liste par Pokémon est celle du
// planificateur communautaire pokopia-planner (adamspecial/pokopia-planner, data.json) :
//   - `sz: 'n'` : trop grand pour une chambre (le plus petit logement en kit), testé par
//     des joueurs → grand ;
//   - `sz: 'n?'` : classé grand sans certitude → grand, incertain ;
//   - `sz: 'y'` : tient dans une chambre, testé → normal (sa nuance petit/moyen, devinée
//     d'après la taille officielle, ne change rien aux portes ni aux lits) ;
//   - `sz: 'y?'` ou `'?'` : normal, incertain.
// On n'en retient que ce fait de jeu, pas le reste du fichier. Un Pokémon absent du
// planificateur (DLC récent…) reste sans taille : l'app l'affiche « à vérifier », sauf s'il
// a été relevé en jeu dans src/data/tailles-complement.json (ce fichier prime, et le script
// ne fait que signaler un désaccord avec la source).
import fs from 'node:fs'

const SOURCE = 'https://raw.githubusercontent.com/adamspecial/pokopia-planner/main/data.json'
const DONNEES = new URL('../src/data/', import.meta.url)
const FICHIER = new URL('tailles.json', DONNEES)

const args = process.argv.slice(2)
const ecrire = args.includes('--ecrire')
const local = args.includes('--local') ? args[args.indexOf('--local') + 1] : null

/** Nom du planificateur -> nom(s) anglais de notre pokemon.json, quand ils diffèrent. */
const ALIAS = {
  'Shellos (West Sea)': ['Shellos'],
  'Gastrodon (West Sea)': ['Gastrodon'],
  'Wooper (Paldean)': ['Paldean Wooper'],
  'Tatsugiri (Curly)': ['Tatsugiri Curly Form'],
  'Tatsugiri (Droopy)': ['Tatsugiri Droopy Form'],
  'Tatsugiri (Stretchy)': ['Tatsugiri Stretchy Form'],
  'Rotom (Stereo)': ['Stereo Rotom'],
  'Greedent (Cook)': ['Greedent'],
  'Toxtricity (Amped)': ['Toxtricity Amped Form'],
  'Toxtricity (Low Key)': ['Toxtricity Low Key Form'],
  'Tinkaton (Supervisor)': ['Tinkaton'],
  Frillish: ['Frillish Male Form', 'Frillish Female Form'],
  Jellicent: ['Jellicent Male Form', 'Jellicent Female Form'],
}

const texte = local
  ? fs.readFileSync(local, 'utf8')
  : await fetch(SOURCE).then((r) => {
      if (!r.ok) throw new Error(`${SOURCE} : HTTP ${r.status}`)
      return r.text()
    })
const leurs = JSON.parse(texte).pokemon
if (!Array.isArray(leurs) || !leurs.length) throw new Error('data.json : pas de liste `pokemon`')

const nos = JSON.parse(fs.readFileSync(new URL('pokemon.json', DONNEES), 'utf8'))
const reduire = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '')
const parReduit = new Map(nos.map((p) => [reduire(p.en), p.en]))

const tailles = {}
const ignores = []
for (const p of leurs) {
  const cibles = ALIAS[p.n] || (parReduit.has(reduire(p.n)) ? [parReduit.get(reduire(p.n))] : [])
  if (!cibles.length) {
    ignores.push(p.n)
    continue
  }
  const sz = String(p.sz || '?')
  const taille = sz.startsWith('n') ? 'grand' : 'normal'
  const incertain = sz.endsWith('?')
  for (const en of cibles) tailles[en] = incertain ? `${taille}?` : taille
}

const trie = Object.fromEntries(Object.keys(tailles).sort().map((n) => [n, tailles[n]]))
const compte = {}
for (const v of Object.values(trie)) compte[v] = (compte[v] || 0) + 1
console.log('répartition :', JSON.stringify(compte))
console.log(`absents de notre Pokédex, ignorés (${ignores.length}) : ${ignores.join(', ') || '—'}`)
// Nos relevés en jeu (tailles-complement.json) : jamais réécrits, mais confrontés à la source.
const releves = JSON.parse(fs.readFileSync(new URL('tailles-complement.json', DONNEES), 'utf8')).tailles
const desaccords = Object.keys(releves).filter((n) => trie[n] && trie[n].replace('?', '') !== releves[n])
console.log(`relevés en jeu contredits par la source (${desaccords.length}) : ${desaccords.map((n) => `${n} relevé ${releves[n]}, source ${trie[n]}`).join(', ') || '—'}`)
const sans = nos.filter((p) => !trie[p.en] && !releves[p.en]).map((p) => p.en)
console.log(`sans taille, à vérifier (${sans.length}) : ${sans.join(', ') || '—'}`)

const avant = fs.existsSync(FICHIER) ? JSON.parse(fs.readFileSync(FICHIER, 'utf8')).tailles : {}
const changes = [...new Set([...Object.keys(avant), ...Object.keys(trie)])].filter((n) => avant[n] !== trie[n])
console.log(`changements (${changes.length}) : ${changes.slice(0, 30).map((n) => `${n} ${avant[n] || '—'} → ${trie[n] || '—'}`).join(', ') || '—'}`)

if (!ecrire) console.log('\nRien écrit. Relancer avec --ecrire pour appliquer.')
else {
  const sortie = {
    _lisezMoi:
      "Taille des Pokémon : `grand` occupe 2×2 cases (porte double, passages de 2 cases, grand lit, pas de chambre), `normal` 1 case. Un `?` marque un classement incertain ; un Pokémon absent est à vérifier. D'après le planificateur communautaire pokopia-planner (tests de joueurs) — aucune source officielle. Produit par scripts/importer-tailles.mjs — ne pas éditer à la main : les relevés en jeu vont dans tailles-complement.json.",
    _source: SOURCE,
    tailles: trie,
  }
  fs.writeFileSync(FICHIER, JSON.stringify(sortie, null, 1) + '\n')
  console.log('\nsrc/data/tailles.json écrit.')
}
