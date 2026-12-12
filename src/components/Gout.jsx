import { Tooltip } from 'antd'
import { ICONE_GOUT } from './Icones'
import { urlSpriteAliment } from '../data/images'
import { alimentsDe, frAliment, frPokemon, goutBrutDe, goutDe } from '../data'

/**
 * Le goût préféré d'un Pokémon, sur le gabarit des marques d'habitat et de ville. Partagé
 * par la vue habitat (sous chaque colocataire) et la fiche Pokémon (dans l'en-tête).
 */
export function MarqueGout({ nom, className = '' }) {
  const cle = goutBrutDe(nom)
  const IconeG = ICONE_GOUT[cle]
  return (
    <span
      className={(className ? className + ' ' : '') + 'marque-gout gout-' + cle}
      title="Goût préféré : les aliments de ce goût font monter son confort plus vite"
    >
      {IconeG && <IconeG />}
      goût {goutDe(nom).toLowerCase()}
    </span>
  )
}

/** La liste des aliments du goût d'un Pokémon : sprite et nom, sur deux colonnes. */
export function ListeAliments({ nom }) {
  return (
    <ul className="liste-aliments">
      {alimentsDe(nom).map((aliment) => (
        <li key={aliment.en}>
          <img src={urlSpriteAliment(aliment.sprite)} alt="" width="22" height="22" />
          {frAliment(aliment)}
        </li>
      ))}
    </ul>
  )
}

/**
 * Au survol, les aliments du goût d'un Pokémon : la réponse à « que lui donner ? ».
 * Dans une fiche de colocataire, une douzaine d'images chargeait trop une ligne qui n'en
 * demande qu'une ; l'infobulle les nomme en plus. Sans goût connu, pas d'infobulle du tout.
 */
export function BulleAliments({ nom, children }) {
  if (!alimentsDe(nom).length) return children
  return (
    <Tooltip
      title={
        <div className="bulle-aliments">
          <span className="bulle-tete">
            <strong>À offrir à {frPokemon(nom)}</strong>
            <span className="bulle-en">aliments au goût {goutDe(nom).toLowerCase()}</span>
          </span>
          <ListeAliments nom={nom} />
        </div>
      }
      mouseEnterDelay={0.25}
      placement="bottom"
      classNames={{ root: 'bulle-objet bulle-large' }}
    >
      {children}
    </Tooltip>
  )
}
