import { comparerParNumero, logeable, objets, pokemon, pokemonParNom } from '../data'
import { estGrand } from '../data/tailles'
import { CLES_VILLE } from '../data/villes'
import { cleVilleDe } from '../utils/villesStorage'
import methodesJson from '../data/methodes.json'

/**
 * Des données de démonstration, pour voir l'app « habitée » pendant le développement :
 * quelques habitats, une liste de courses, des méthodes connues et une ville renommée.
 *
 * Chargé par main.jsx en mode dev SEULEMENT (la branche disparaît du build), et seulement
 * sur demande : `?demo` dans l'adresse, ou `VITE_DEMO=1` au lancement
 * (`VITE_DEMO=1 npm run desktop:dev` pour la fenêtre Tauri).
 *
 * Ne remplit que les clés VIDES : des données déjà saisies ne sont jamais écrasées. Les
 * habitats font exception : ceux de la démo s'ajoutent aux vôtres (cf. `habitats`). Pour
 * repartir de zéro, vider le stockage du site (`localStorage.clear()` dans la console), puis
 * relancer avec `?demo`.
 *
 * Les noms viennent des vraies données, choisis à pas fixe plutôt qu'au hasard : la démo
 * est la même à chaque fois, et chaque entrée passe les `assainir` des magasins.
 */

const vide = (cle) => {
  const v = localStorage.getItem(cle)
  return v === null || v === '[]' || v === '{}'
}

/**
 * Des habitats composés pour les jeux de tests : chaque ville en reçoit plusieurs, chacun
 * monté pour exercer un cas de l'interface —
 *   - `unanime`  : quatre colocataires qui réclament la même ambiance ;
 *   - `melange`  : trois colocataires aux ambiances différentes (bandeau « Ambiances
 *                  différentes ») ;
 *   - `duo`      : deux colocataires, dimensions relevées au générateur ;
 *   - `solo`     : un Pokémon seul — pas de compteur « N Pokémon » sur les objets ;
 *   - `grand`    : un grand Pokémon (2×2) et un colocataire, dimensions trop justes.
 * Fonds Bulleux est en plus logée en entier, pour sa jauge à 100 %.
 * Un Pokémon ne vit que dans un enclos : aucun n'est repris d'un habitat à l'autre.
 */
function habitats(existants = []) {
  const pris = new Set(existants.flatMap((h) => h.pokemon || []))
  const candidats = pokemon
    .map((p) => p.en)
    .filter((n) => logeable(n) && pokemonParNom.get(n)?.habitat && !pris.has(n))
    .sort(comparerParNumero)

  // Par ville — réattributions du joueur comprises, sans quoi un groupe tomberait dans
  // « Villes mêlées » —, puis par ambiance : de quoi composer des groupes vraisemblables.
  let attributions = {}
  try {
    attributions = JSON.parse(localStorage.getItem('pokopia:villes') || '{}') || {}
  } catch {
    /* stockage illisible : les villes par défaut suffisent */
  }
  const parVille = new Map(CLES_VILLE.map((v) => [v, new Map()]))
  for (const n of candidats) {
    const parAmbiance = parVille.get(cleVilleDe(attributions, n))
    if (!parAmbiance) continue
    const amb = pokemonParNom.get(n).habitat
    if (!parAmbiance.has(amb)) parAmbiance.set(amb, [])
    parAmbiance.get(amb).push(n)
  }

  /** Le premier Pokémon libre qui passe le filtre, pris à pas fixe pour varier la démo. */
  const prendre = (liste, filtre = () => true, pas = 3) => {
    const libres = liste.filter((n) => !pris.has(n) && filtre(n))
    const n = libres[(pas * 7) % Math.max(libres.length, 1)] ?? libres[0]
    if (n) pris.add(n)
    return n
  }

  const maintenant = Date.now()
  const sortie = []
  const idsExistants = new Set(existants.map((h) => h.id))
  const ajouter = (id, noms, dimensions) => {
    const groupe = noms.filter(Boolean)
    if (!groupe.length) return
    // Déjà semé lors d'une démo précédente : il ne sera pas réécrit, ses Pokémon restent libres.
    if (idsExistants.has(`demo-hab-${id}`)) {
      groupe.forEach((n) => pris.delete(n))
      return
    }
    const h = { id: `demo-hab-${id}`, pokemon: groupe, creeLe: maintenant - sortie.length * 3_600_000 }
    if (dimensions) h.dimensions = dimensions
    sortie.push(h)
  }

  CLES_VILLE.forEach((ville, iv) => {
    const ambiances = [...parVille.get(ville).entries()].sort((a, b) => b[1].length - a[1].length)
    if (!ambiances.length) return
    const tous = ambiances.flatMap(([, l]) => l)
    const petit = (n) => !estGrand(n)

    // Quatre colocataires d'une même ambiance, la plus peuplée de la ville.
    const [, principale] = ambiances[0]
    ajouter(`${ville}-unanime`, [0, 1, 2, 3].map((k) => prendre(principale, petit, iv + k)))

    // Trois ambiances différentes sous un même toit.
    ajouter(
      `${ville}-melange`,
      ambiances.slice(0, 3).map(([, l], k) => prendre(l, petit, iv + k + 2)),
    )

    // Un duo, maison relevée au générateur.
    ajouter(`${ville}-duo`, [prendre(tous, petit, iv + 4), prendre(tous, petit, iv + 5)], {
      largeur: 4 + (iv % 3),
      longueur: 5,
      hauteurMur: 3,
      portes: 1,
    })

    // Un Pokémon seul.
    ajouter(`${ville}-solo`, [prendre(tous, petit, iv + 6)])

    // Un grand Pokémon, dans une maison trop juste pour lui : les avertissements s'affichent.
    const grand = prendre(tous, estGrand, iv)
    if (grand)
      ajouter(`${ville}-grand`, [grand, prendre(tous, petit, iv + 8)], {
        largeur: 3,
        longueur: 3,
        hauteurMur: 2,
        portes: 1,
      })
  })

  // Une ville logée en entier — Fonds Bulleux, la moins peuplée —, pour voir sa jauge à
  // 100 % briller (cf. ProgressionVilles.css). Tous ses Pokémon logeables qui restent, en
  // habitats de quatre ; un grand Pokémon (2×2) a le sien.
  const VILLE_COMPLETE = 'fonds-bulleux'
  const restants = [...pokemonParNom.keys()]
    .filter((n) => logeable(n) && !pris.has(n) && cleVilleDe(attributions, n) === VILLE_COMPLETE)
    .sort(comparerParNumero)
  const petits = restants.filter((n) => !estGrand(n))
  // L'id suit le premier occupant, pas un rang : une démo relancée complète la ville sans
  // buter sur les ids de la précédente.
  const id = (groupe) => `${VILLE_COMPLETE}-complet-${groupe[0].toLowerCase().replace(/\W+/g, '-')}`
  restants.filter(estGrand).forEach((n) => ajouter(id([n]), [n]))
  for (let i = 0; i < petits.length; i += 4) ajouter(id(petits.slice(i, i + 4)), petits.slice(i, i + 4))
  restants.forEach((n) => pris.add(n))

  return sortie
}

function courses() {
  const pas = Math.floor(objets.length / 6)
  const choisis = [0, 1, 2, 3, 4].map((i) => objets[i * pas + 7]?.en).filter(Boolean)
  const methodes = methodesJson.methodes.filter((m) => !m.objet).slice(0, 2)
  return [
    ...choisis.map((nom, i) => ({ type: 'objet', nom, quantite: [2, null, 5, 1, 12][i], coche: i === 1 })),
    ...methodes.map((m, i) => ({ type: 'methode', nom: m.en, quantite: i ? 20 : 40, coche: false })),
    { type: 'texte', nom: 'Bois flotté pour la terrasse', quantite: 8, coche: false },
  ]
}

const methodesConnues = () =>
  methodesJson.methodes.filter((_, i) => i % 3 === 0 || i % 7 === 1).map((m) => m.en)

const SEMIS = {
  'pokopia:courses': courses,
  'pokopia:methodes': methodesConnues,
  'pokopia:villes:noms': () => ({ 'ville-nouvelle': 'Bourg-Lagon' }),
}

/** Sème les données de démo si on le demande ; sans effet sinon. */
export function semerSiDemande() {
  const demande =
    /[?&]demo\b/.test(window.location.search) ||
    /[?&]demo\b/.test(window.location.hash) ||
    import.meta.env.VITE_DEMO === '1'
  if (!demande) return
  try {
    const semees = []
    // Les habitats de test s'AJOUTENT à ceux qui existent : seules les entrées de démo
    // absentes sont écrites, et sans reprendre un Pokémon déjà logé.
    const existants = JSON.parse(localStorage.getItem('pokopia:habitats') || '[]')
    const ids = new Set(existants.map((h) => h.id))
    const ajouts = habitats(existants).filter((h) => !ids.has(h.id))
    if (ajouts.length) {
      localStorage.setItem('pokopia:habitats', JSON.stringify([...existants, ...ajouts]))
      semees.push(`pokopia:habitats (+${ajouts.length})`)
    }
    for (const [cle, fabriquer] of Object.entries(SEMIS)) {
      if (!vide(cle)) continue
      localStorage.setItem(cle, JSON.stringify(fabriquer()))
      semees.push(cle)
    }
    console.info('[démo] clés remplies :', semees.length ? semees.join(', ') : 'aucune (déjà remplies)')
  } catch (e) {
    console.warn('[démo] stockage indisponible', e)
  }
}
