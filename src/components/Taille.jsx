import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { frObjet, frPokemon } from '../data'
import { GRANDS_LITS, PETITS_LITS, tailleDe, tailleIncertaine } from '../data/tailles'

const LIBELLE = { grand: 'grand (2×2)', normal: '1 case', inconnue: 'taille à vérifier' }
const TITRE = {
  grand: 'Grand Pokémon : il occupe 2×2 cases — porte double, passages de 2 cases, grand lit, pas de chambre',
  normal: 'Pokémon de taille normale : 1 case, porte et lit simples lui suffisent',
  inconnue: 'Taille pas encore relevée pour ce Pokémon',
}

/** La taille d'un Pokémon, en marque courte : même gabarit que l'habitat et le goût. */
export function MarqueTaille({ nom, className = '' }) {
  const taille = tailleDe(nom)
  const doute = taille !== 'inconnue' && tailleIncertaine(nom)
  return (
    <span
      className={`marque-taille taille-${taille} ${className}`.trim()}
      title={TITRE[taille] + (doute ? ' (classement incertain)' : '')}
    >
      {LIBELLE[taille]}
      {doute ? ' ?' : ''}
    </span>
  )
}

const lienObjet = (en) => (
  <Link key={en} to={`/objet/${encodeURIComponent(en)}`}>
    {frObjet(en)}
  </Link>
)
const enumerer = (elements) =>
  elements.map((e, i) => (
    <Fragment key={i}>
      {i > 0 && (i === elements.length - 1 ? ' ou ' : ', ')}
      {e}
    </Fragment>
  ))

/**
 * Ce qu'exige un grand Pokémon dans une maison. `noms` : les grands concernés — nommés
 * quand il y en a plusieurs ou qu'on parle d'un groupe.
 */
export function BesoinsGrands({ noms, nommer = true }) {
  if (!noms.length) return null
  return (
    <p className="besoins-grands">
      {nommer ? (
        <>
          <strong>{noms.map(frPokemon).join(', ')}</strong>
          {noms.length > 1 ? ' sont grands' : ' est grand'} (2×2 cases), il faut :{' '}
        </>
      ) : (
        <>Grand Pokémon (2×2 cases), il lui faut : </>
      )}
      porte double, passages de 2 cases jusqu’au lit, et un grand lit —{' '}
      {enumerer(GRANDS_LITS.map(lienObjet))}. Pas de {enumerer(PETITS_LITS.map(lienObjet))}, trop
      étroits, ni de chambre (le plus petit logement en kit).
    </p>
  )
}
