import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Input, Segmented, Tooltip } from 'antd'
import { COLONNES, THEMES } from '../data/tendances'
// L'illustration officielle de Starmilly (reprise de Pokékalos), embarquée comme celle de
// l'accueil : l'appli ne fait aucune requête réseau.
import illustrationStarmilly from '../assets/starmilly.webp'
import { correspond, normaliser } from '../utils/recherche'
import './TendancesPage.css'

/**
 * Ce que Starmilly dit de chaque thème, dans sa bulle. Pas un texte du jeu : une phrase à
 * nous, pour que changer de thème la fasse parler.
 */
const PHRASES = {
  cool: 'Des accessoires qui en jettent, une pose assurée : épate-moi !',
  beautiful: 'De l’élégant, du raffiné : je veux une photo à couper le souffle.',
  cute: 'Du tout doux, du tout rond : fais-moi fondre !',
  clever: 'Des livres, des machines, des lunettes : une photo qui fait réfléchir.',
  tough: 'Du solide, du costaud : montre-moi de la force !',
}

/**
 * Les confettis qui entourent Starmilly. Fixés une fois pour toutes (un tirage à chaque
 * rendu les ferait sauter) : position en % de son cadre, forme, couleur de la charte,
 * rotation et décalage de leur lent flottement.
 */
const CONFETTIS = [
  [4, 12, 'rect', 'accent', -20, 0],
  [14, 58, 'rond', 'actif', 0, 1.2],
  [9, 84, 'ruban', 'second', 35, 0.6],
  [22, 4, 'rond', 'ambre', 0, 2.1],
  [26, 34, 'ruban', 'accent', -40, 1.7],
  [74, 6, 'rect', 'actif', 15, 0.3],
  [86, 26, 'ruban', 'ambre', 50, 2.6],
  [93, 52, 'rond', 'accent', 0, 1],
  [80, 76, 'rect', 'second', -30, 3],
  [95, 88, 'ruban', 'actif', 20, 0.9],
  [62, 0, 'ruban', 'second', -15, 2.3],
  [36, 92, 'rect', 'ambre', 45, 1.5],
]

/** Starmilly, son halo, ses confettis et sa bulle : elle annonce le thème choisi. */
function Starmilly({ theme }) {
  return (
    <div className="tendances-hote">
      {/* La clé relance l'animation d'entrée à chaque changement de thème. */}
      <p className="tendances-bulle" key={'bulle-' + theme.cle} aria-live="polite">
        <strong>Tendance du moment : {theme.fr} !</strong>
        <span>{PHRASES[theme.cle]}</span>
      </p>
      <div className="tendances-scene" aria-hidden="true">
        <span className="tendances-halo" />
        {CONFETTIS.map(([x, y, forme, couleur, angle, delai], i) => (
          <span
            key={i}
            className={`confetti confetti-${forme} confetti-${couleur}`}
            style={{ left: `${x}%`, top: `${y}%`, '--angle': `${angle}deg`, animationDelay: `-${delai}s` }}
          />
        ))}
        <img key={'img-' + theme.cle} className="tendances-starmilly" src={illustrationStarmilly} alt="" />
      </div>
    </div>
  )
}

/**
 * Les tendances de Starmilly (DLC Déclic Déco) : on choisit le thème donné en jeu, et la
 * page dit quoi mettre sur la photo, en trois colonnes côte à côte — accessoires, objets,
 * papiers peints — chacune avec son propre défilement.
 *
 * La tendance de la semaine est tirée au hasard pour chaque joueur : il n'y a pas de
 * calendrier à montrer, seulement le thème à choisir. Les caractéristiques des Pokémon
 * demandées ne sont pas traitées ici : le jeu suggère déjà les modèles.
 */

export default function TendancesPage() {
  const [params, setParams] = useSearchParams()
  const theme = THEMES.find((t) => t.cle === params.get('theme')) || THEMES[0]
  const [saisie, setSaisie] = useState(params.get('q') || '')
  const terme = normaliser(useDeferredValue(saisie).trim())

  const regler = (cle, valeur) => {
    const suivants = new URLSearchParams(params)
    if (valeur) suivants.set(cle, valeur)
    else suivants.delete(cle)
    setParams(suivants, { replace: true })
  }

  const colonnes = useMemo(
    () =>
      COLONNES.map((c) => ({
        ...c,
        total: theme[c.cle].length,
        liste: terme ? theme[c.cle].filter((e) => correspond(terme, e.en, e.fr)) : theme[c.cle],
      })),
    [theme, terme],
  )

  return (
    <>
      <div className="wrap page-tete tendances-tete">
        <div>
          <p className="etiquette">Tendances · Déclic Déco</p>
          <h1>Les tendances de Starmilly</h1>
          <p className="liste-chapeau">
            Choisissez le thème que Starmilly vous a donné : voici ce qui rapporte une étoile
            sur la photo. Les listes valent pour l’objet sans peinture ni motif — repeint, il
            peut entrer dans un thème de plus, jamais en sortir.
          </p>
        </div>
        <Starmilly theme={theme} />
      </div>

      <div className="controls">
        <div className="wrap controls-inner">
          <Segmented
            size="large"
            value={theme.cle}
            onChange={(v) => regler('theme', v)}
            options={THEMES.map((t) => ({ value: t.cle, label: t.fr }))}
          />
          <div className="field">
            <Input
              allowClear
              size="large"
              value={saisie}
              onChange={(e) => {
                setSaisie(e.target.value)
                regler('q', e.target.value.trim())
              }}
              placeholder="Chercher dans les trois colonnes…"
              aria-label="Chercher un accessoire, un objet ou un papier peint"
            />
          </div>
        </div>
      </div>

      <div className="wrap tendances-colonnes">
        {colonnes.map((c) => (
          <section key={c.cle} className="tendances-colonne" aria-labelledby={`col-${c.cle}`}>
            <header className="tendances-colonne-tete">
              <h2 id={`col-${c.cle}`}>
                {c.libelle}
                <span className="tendances-compte">
                  {terme ? `${c.liste.length} / ${c.total}` : c.total}
                </span>
              </h2>
              <p>{c.aide}</p>
            </header>
            {c.liste.length ? (
              <ul className="tendances-grille">
                {c.liste.map((e) => (
                  <li key={e.en}>
                    <Entree e={e} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="tendances-vide">Rien ne correspond.</p>
            )}
          </section>
        ))}
      </div>

      <p className="wrap note-source">
        Sources : Serebii (listes par thème) et Pokékalos (noms français). Les noms marqués
        d’un astérisque sont traduits par nous, faute de relevé en jeu.
      </p>
    </>
  )
}

/**
 * Une case de la grille : la vignette seule, le nom au survol. Des centaines de noms écrits
 * sous les images ne se lisent pas, là où un sprite se reconnaît d'un coup d'œil — c'est le
 * parti des vignettes « nues » de la vue Habitat. Un lien quand l'appli en a la fiche.
 */
function Entree({ e }) {
  const nom = e.fr + (!e.releve && e.fr !== e.en ? ' *' : '')
  const bulle = (
    <span className="bulle-tete">
      <strong>{nom}</strong>
      {e.fr !== e.en && <span className="bulle-en">{e.en}</span>}
      {!e.releve && e.fr !== e.en && <span className="bulle-en">* nom traduit par nous, pas encore relevé en jeu</span>}
    </span>
  )
  const image = e.url ? <img src={e.url} alt="" width="56" height="56" loading="lazy" /> : <span className="tendances-sans-image" />
  return (
    <Tooltip title={bulle} mouseEnterDelay={0.25} placement="top" classNames={{ root: 'bulle-objet' }}>
      {e.lien ? (
        <Link className="tendances-case" to={e.lien} aria-label={nom}>
          {image}
        </Link>
      ) : (
        <span className="tendances-case" role="img" aria-label={nom} tabIndex={0}>
          {image}
        </span>
      )}
    </Tooltip>
  )
}
