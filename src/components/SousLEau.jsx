import { IconeVague } from './Icones'
import { DETAIL_SOUS_LEAU, FR_SOUS_LEAU, sousLEauDe } from '../data/sousLEau'

/**
 * Ce Pokémon vous suit-il sous l'eau, et comment : nage libre ou marche au fond. Rien
 * s'il ne plonge pas — l'absence de marque est la réponse la plus courante.
 */
export function MarqueSousLEau({ nom, className = '' }) {
  const mode = sousLEauDe(nom)
  if (!mode) return null
  return (
    <span
      className={(className ? className + ' ' : '') + 'marque-sous-leau sous-leau-' + mode}
      title={DETAIL_SOUS_LEAU[mode]}
    >
      <IconeVague />
      {FR_SOUS_LEAU[mode].toLowerCase()}
    </span>
  )
}
