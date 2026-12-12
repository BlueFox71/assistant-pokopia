// Complète les TYPES des Pokémon que Pokébip ne couvre pas, depuis les fiches Pokopia de Serebii.
//
//   node scripts/importer-serebii-types.mjs            télécharge, compare, n'écrit rien
//   node scripts/importer-serebii-types.mjs --ecrire   applique à src/data/pokemon.json
//
// Pokébip (scripts/importer-pokebip.mjs) reste la source des types : son Pokédex s'arrête
// au principal, et laisse sans type le Bassin, les événements et quelques formes. Ce script
// ne touche QUE les entrées sans type — il ne contredit jamais Pokébip.
//
// Chaque fiche Serebii (pokemonpokopia/pokedex/<slug>.shtml) montre les types en icônes,
// `/pokedex-sv/type/icon/<type>.png`, et ce sont les seules de la page. Le slug se devine :
// d'abord le suffixe du sprite (« 592-frillishfemaleform » → frillishfemaleform), puis le
// nom anglais compacté, puis l'espèce seule (premier mot) — une forme a les types de son
// espèce, sauf exceptions que la fiche de la forme, essayée d'abord, aura données.
import fs from 'node:fs'

const FICHIER = new URL('../src/data/pokemon.json', import.meta.url)
const BASE = 'https://www.serebii.net/pokemonpokopia/pokedex/'
const ecrire = process.argv.includes('--ecrire')

/** Types anglais de Serebii → nos clés (cf. FR_TYPE dans src/data/index.js). */
const TYPES = {
  steel: 'acier', fighting: 'combat', dragon: 'dragon', water: 'eau', electric: 'electrik',
  fairy: 'fee', fire: 'feu', ice: 'glace', bug: 'insecte', normal: 'normal', grass: 'plante',
  poison: 'poison', psychic: 'psy', rock: 'roche', ground: 'sol', ghost: 'spectre',
  dark: 'tenebres', flying: 'vol',
}

const compact = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

function slugs(p) {
  const candidats = []
  const suffixe = p.sprite?.split('-').slice(1).join('')
  if (suffixe) candidats.push(suffixe)
  candidats.push(compact(p.en), compact(p.en.split(' ')[0]))
  return [...new Set(candidats)]
}

async function typesDe(p) {
  for (const slug of slugs(p)) {
    const rep = await fetch(BASE + slug + '.shtml', { headers: { 'User-Agent': 'Mozilla/5.0' } })
    if (!rep.ok) continue
    const html = await rep.text()
    const anglais = [...new Set([...html.matchAll(/type\/icon\/([a-z]+)\.png/g)].map((m) => m[1]))]
    if (!anglais.length) continue
    const inconnus = anglais.filter((t) => !TYPES[t])
    if (inconnus.length) return { slug, erreur: `type inconnu : ${inconnus.join(', ')}` }
    return { slug, types: anglais.map((t) => TYPES[t]) }
  }
  return { erreur: `aucune fiche (${slugs(p).join(', ')})` }
}

const nôtres = JSON.parse(fs.readFileSync(FICHIER, 'utf8'))
const aCompleter = nôtres.filter((p) => !p.types?.length)
console.log(`sans type : ${aCompleter.length}`)

const trouves = new Map()
const rates = []
for (const p of aCompleter) {
  const r = await typesDe(p)
  if (r.types) {
    trouves.set(p.en, r.types)
    console.log(`  ${p.fr.padEnd(28)} ${r.types.join(' / ').padEnd(18)} (${r.slug})`)
  } else rates.push(`${p.fr} (${p.en}) : ${r.erreur}`)
  // Une requête à la fois, sans hâte : Serebii n'a pas à subir une rafale.
  await new Promise((ok) => setTimeout(ok, 300))
}

if (rates.length) console.log(`\nnon trouvés (${rates.length}) :\n  ` + rates.join('\n  '))
console.log(`\ncomplétés : ${trouves.size}/${aCompleter.length}`)

if (!ecrire) {
  console.log('\nRien écrit. Relancer avec --ecrire pour appliquer.')
} else {
  const suivant = nôtres.map((p) => (trouves.has(p.en) ? { ...p, types: trouves.get(p.en) } : p))
  fs.writeFileSync(FICHIER, JSON.stringify(suivant, null, 1))
  console.log('\nsrc/data/pokemon.json mis à jour.')
}
