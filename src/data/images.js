/**
 * Résolution des URL de sprites, mutualisée.
 *
 * Les 1 216 vignettes (843 objets, 373 Pokémon) viennent de l'index des préférences et,
 * pour les 129 objets d'objets-complement.json, du catalogue de Serebii ; les
 * 48 aliments de Serebii (cf. scripts/importer-aliments.mjs) : elles sont globées une seule fois ici et indexées dans deux Map, plutôt que
 * re-résolues à chaque rendu de vignette — l'index affiche jusqu'à 3 000 chips d'un
 * coup quand tout est déplié.
 *
 * Le nom de fichier est la clé de sprite portée par `objets.json` / `pokemon.json`
 * (`plainchest`, `025`, `422-shelloseastsea`…), pas le nom de l'objet.
 */

const modulesObjets = import.meta.glob('./sprites/objets/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

const modulesPokemon = import.meta.glob('./sprites/pokemon/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

const modulesAliments = import.meta.glob('./sprites/aliments/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

/* Les méthodes sans objet au catalogue (blocs, murs, sols…), cf. importer-serebii-methodes.mjs. */
const modulesMethodes = import.meta.glob('./sprites/methodes/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

/* Ce que les tendances comptent sans qu'on l'ait au catalogue (accessoires, décor naturel),
   cf. scripts/importer-serebii-tendances.mjs. */
const modulesTendances = import.meta.glob('./sprites/tendances/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

/** `./sprites/objets/plainchest.webp` -> `plainchest` */
const cleDepuisChemin = (chemin) =>
  (chemin.split('/').pop() || '').replace(/\.webp$/i, '')

function indexer(modules) {
  const index = new Map()
  for (const chemin of Object.keys(modules)) index.set(cleDepuisChemin(chemin), modules[chemin])
  return index
}

const objetsParCle = indexer(modulesObjets)
const pokemonParCle = indexer(modulesPokemon)
const alimentsParCle = indexer(modulesAliments)
const methodesParCle = indexer(modulesMethodes)
const tendancesParCle = indexer(modulesTendances)

/** URL de la vignette d'une entrée de tendance hors catalogue, ou null. */
export const urlSpriteTendance = (cle) => (cle && tendancesParCle.get(cle)) || null

/** URL de la vignette d'un objet, ou null si la clé est inconnue. */
export const urlSpriteObjet = (cle) => (cle && objetsParCle.get(cle)) || null

/** URL de la vignette d'un Pokémon, ou null si la clé est inconnue. */
export const urlSpritePokemon = (cle) => (cle && pokemonParCle.get(cle)) || null

/** URL de la vignette d'un aliment, ou null si la clé est inconnue. */
export const urlSpriteAliment = (cle) => (cle && alimentsParCle.get(cle)) || null

/* Les plats et leurs ingrédients, d'après Pokékalos (cf. importer-pokekalos-recettes.mjs). */
const modulesRecettes = import.meta.glob('./sprites/recettes/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})
const recettesParCle = indexer(modulesRecettes)

/** URL de l'image d'un plat ou d'un ingrédient, d'après son numéro Pokékalos, ou null. */
export const urlSpriteRecette = (id) => (id && recettesParCle.get(id)) || null

/** URL de la vignette d'une méthode : celle de son objet s'il est au catalogue, sinon la sienne. */
export const urlSpriteMethode = (m) =>
  (m && (m.objet ? objetsParCle.get(m.sprite) : methodesParCle.get(m.sprite))) || null

/*
 * Les icônes du jeu, découpées dans des captures (assets/) : une par spécialité, nommée
 * d'après son nom français sans accents (`coupe-de-bois`), et une par ville, nommée
 * d'après sa clé dans data/villes.js (`flotiles`).
 */

const modulesSpecialites = import.meta.glob('./sprites/specialites/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

const modulesVilles = import.meta.glob('./sprites/villes/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

const specialitesParCle = indexer(modulesSpecialites)
const villesParCle = indexer(modulesVilles)

/** « Coupe de bois » -> `coupe-de-bois`, « Île Rêve » -> `ile-reve`. */
const cleSpecialite = (nom) =>
  nom
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')

/** URL de l'icône d'une spécialité, d'après son nom français, ou null. */
export const urlIconeSpecialite = (nom) => (nom && specialitesParCle.get(cleSpecialite(nom))) || null

/** URL de l'icône d'une ville, d'après sa clé, ou null. */
export const urlIconeVille = (cle) => (cle && villesParCle.get(cle)) || null

/* Les ressources des Îles Rêve absentes du catalogue, découpées dans l'infographie de
   PokopiaFR ou dans des captures du jeu (cf. data/ilesDeReve.js). */
const modulesIles = import.meta.glob('./sprites/iles/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})
const ilesParCle = indexer(modulesIles)

/** URL de l'icône d'une ressource d'Île Rêve, ou null. */
export const urlSpriteIle = (cle) => (cle && ilesParCle.get(cle)) || null

/*
 * Les icônes des 18 types, celles de Pokémon Écarlate et Violet que Serebii montre sur ses
 * fiches Pokopia (pokedex-sv/type/icon/<type>.png), nommées d'après nos clés (`electrik`).
 */
const modulesTypes = import.meta.glob('./sprites/types/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})
const typesParCle = indexer(modulesTypes)

/** URL de l'icône d'un type, d'après sa clé (`feu`, `tenebres`…), ou null. */
export const urlIconeType = (cle) => (cle && typesParCle.get(cle)) || null

/*
 * Les visuels des événements (captures et annonces), nommés `<slug>-<n>.webp` : le slug de
 * evenements.json sans ses apostrophes, puis le rang — le 1 sert de bannière.
 */
const modulesEvenements = import.meta.glob('./sprites/evenements/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})
const imagesParEvenement = new Map()
for (const [chemin, url] of Object.entries(modulesEvenements)) {
  const m = cleDepuisChemin(chemin).match(/^(.*)-(\d+)$/)
  if (!m) continue
  if (!imagesParEvenement.has(m[1])) imagesParEvenement.set(m[1], [])
  imagesParEvenement.get(m[1]).push({ rang: Number(m[2]), url })
}

/** Les visuels d'un événement, d'après son slug, bannière en tête ; [] s'il n'en a pas. */
export const imagesEvenement = (slug) =>
  (imagesParEvenement.get((slug || '').replace(/[^a-z0-9-]/g, '')) || [])
    .slice()
    .sort((a, b) => a.rang - b.rang)
    .map((i) => i.url)
