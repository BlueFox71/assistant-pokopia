import { FR_TYPE } from '../data'
import { urlIconeType } from '../data/images'

/** L'icône ronde d'un type, seule : pour les listes et les menus. */
export function IconeType({ type, taille = 16 }) {
  const url = urlIconeType(type)
  if (!url) return null
  // La taille en style, pas seulement en attributs : des règles comme `.fiche-tete img`
  // (le sprite de 96 px) l'emporteraient sinon.
  return (
    <img
      className="icone-type"
      src={url}
      alt=""
      width={taille}
      height={taille}
      style={{ width: taille, height: taille }}
    />
  )
}

/** Un type en pastille : son icône, son nom, à sa couleur. */
export function PastilleType({ type }) {
  return (
    <span
      className="pastille pastille-type"
      style={{ '--teinte': `var(--t-${type})`, '--teinte-fond': `var(--t-${type}-fond)` }}
    >
      <IconeType type={type} />
      {FR_TYPE[type] || type}
    </span>
  )
}
