/**
 * La taille d'un Pokémon dans les maisons (cf. scripts/importer-tailles.mjs) : un grand
 * Pokémon occupe 2×2 cases. Il lui faut une porte de 2 cases de large, des passages de
 * 2 cases jusqu'à son lit, un grand lit, et il ne loge pas dans une chambre.
 */
import importees from './tailles.json'
import complement from './tailles-complement.json'

/** Les tailles importées, complétées (et corrigées) par nos relevés en jeu. */
const fichier = { tailles: { ...importees.tailles, ...complement.tailles } }

/** Les tailles, avec leur libellé ; `inconnue` : pas encore relevée. */
export const TAILLES = [
  { cle: 'grand', libelle: 'Grand (2×2)' },
  { cle: 'normal', libelle: 'Normal (1 case)' },
  { cle: 'inconnue', libelle: 'À vérifier' },
]

/** Les lits que Serebii dit faits pour les grands Pokémon. */
export const GRANDS_LITS = ['Poké Ball bed', 'Industrial bed', 'Cushion bed']

/** Les lits que Serebii dit étroits : un grand Pokémon y perd du confort. */
export const PETITS_LITS = ['Mini plain bed', 'Iron bed']

/** Nom anglais -> 'grand', 'normal' ou 'inconnue'. */
export const tailleDe = (nom) => (fichier.tailles[nom] || 'inconnue').replace('?', '')

/** Vrai si la taille n'est pas sûre : classement incertain chez la source, ou pas relevée. */
export const tailleIncertaine = (nom) => !fichier.tailles[nom] || fichier.tailles[nom].endsWith('?')

export const estGrand = (nom) => tailleDe(nom) === 'grand'
