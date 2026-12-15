import { Fragment, useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Image, Tooltip } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import { IconeEtoile } from '../components/Icones'
import { VignetteObjet, VignettePokemon } from '../components/Vignette'
import { evenements, frObjet, frPokemon, pokemon, spriteObjet, spritePokemon } from '../data'
import { imagesEvenement, urlSpriteObjet, urlSpritePokemon } from '../data/images'
import './EvenementsPage.css'

/** « Verpom » -> « Applin » : les événements nomment leur Pokémon en français. */
const enParFr = new Map(pokemon.map((p) => [p.fr, p.en]))

const MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const JOUR = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const JOUR_AN = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const date = (iso) => new Date(iso + 'T00:00:00Z')
const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * Les périodes à afficher : deux parties qui se suivent — l'échange de cadeaux de Cadoizo,
 * du 11 au 26 décembre puis du 26 décembre au 10 janvier — n'en font qu'une pour le joueur.
 */
function periodesAffichees(periodes) {
  const sortie = []
  for (const p of periodes) {
    const der = sortie[sortie.length - 1]
    const lendemain = der && new Date(date(der.fin).getTime() + 86_400_000).toISOString().slice(0, 10)
    if (der && p.debut <= lendemain) der.fin = p.fin > der.fin ? p.fin : der.fin
    else sortie.push({ ...p })
  }
  return sortie
}

/**
 * Le ou les mois d'un événement, en tête de carte : « Décembre 2026 », « Décembre 2026 –
 * janvier 2027 » quand il déborde, « Avril 2026 · septembre 2026 » quand il revient.
 */
function libelleMois(periodes) {
  if (!periodes.length) return 'Prochainement'
  const mois = []
  for (const p of periodes) {
    const debut = MOIS.format(date(p.debut))
    const fin = MOIS.format(date(p.fin))
    mois.push(debut === fin ? debut : `${debut} – ${fin}`)
  }
  return majuscule(mois.join(' · '))
}

/** « du 16 novembre au 1er décembre », « le 1er avril » : les dates exactes, sous le mois. */
function libelleDates(p) {
  const memeAnnee = p.debut.slice(0, 4) === p.fin.slice(0, 4)
  const premier = (s) => s.replace(/^1 /, '1er ')
  if (p.debut === p.fin) return `le ${premier(JOUR_AN.format(date(p.debut)))}`
  const debut = premier((memeAnnee ? JOUR : JOUR_AN).format(date(p.debut)))
  return `du ${debut} au ${premier(JOUR_AN.format(date(p.fin)))}`
}

/**
 * En cours, à venir ou terminé, d'après la date du jour et toutes les périodes ;
 * « prochainement » quand l'événement est attendu sans date annoncée.
 */
function statut(periodes, aujourdhui) {
  if (!periodes.length) return 'prochainement'
  if (periodes.some((p) => p.debut <= aujourdhui && aujourdhui <= p.fin)) return 'en-cours'
  if (periodes.some((p) => p.debut > aujourdhui)) return 'a-venir'
  return 'termine'
}

const FR_STATUT = { 'en-cours': 'En cours', 'a-venir': 'À venir', termine: 'Terminé', prochainement: 'Prochainement' }

/** « Du 11 décembre au 10 janvier 2027 », ou, sans dates annoncées, quand on l'attend. */
const libelleDatesEvenement = (e) =>
  e.periodes.length
    ? majuscule(periodesAffichees(e.periodes).map(libelleDates).join(', puis '))
    : `Dates non annoncées${e.attendu ? ` — attendu ${e.attendu}` : ''}`

/** Le sprite du Pokémon d'un événement, ou null s'il n'est pas encore dans notre Pokédex. */
const spriteVedette = (e) => {
  const nom = e.nouveaux?.[0] || enParFr.get(e.pokemon)
  return nom ? urlSpritePokemon(spritePokemon(nom)) : null
}

const JOUR_MS = 86_400_000
const MOIS_COURT = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' })

/**
 * La frise de l'année, au-dessus de la liste : les mois de janvier à décembre (et au-delà
 * quand un événement déborde sur l'année suivante), un point par période d'événement —
 * l'image de son Pokémon, sur une barre qui en montre la durée — et le trait du jour.
 * Survol : titre et dates ; clic : la fiche, comme dans la liste.
 */
function Frise({ evenements, aujourdhui, ouvert, ouvrir }) {
  const periodes = evenements.flatMap((e) =>
    periodesAffichees(e.periodes).map((p) => ({ e, p, etat: statut(e.periodes, aujourdhui) })),
  )
  if (!periodes.length) return null

  // De janvier de la première année à la fin du mois du dernier événement — au moins
  // jusqu'en décembre.
  const premier = periodes.reduce((m, x) => (x.p.debut < m ? x.p.debut : m), periodes[0].p.debut)
  const dernier = periodes.reduce((m, x) => (x.p.fin > m ? x.p.fin : m), periodes[0].p.fin)
  const annee = Number(premier.slice(0, 4))
  const debut = Date.UTC(annee, 0, 1)
  const d = date(dernier)
  const fin = Math.max(Date.UTC(annee + 1, 0, 1), Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))
  const pct = (t) => ((t - debut) / (fin - debut)) * 100

  const mois = []
  for (let t = debut; t < fin; ) {
    const m = new Date(t)
    const suivant = Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1)
    mois.push({ t, gauche: pct(t), largeur: pct(suivant) - pct(t), janvier: m.getUTCMonth() === 0 })
    t = suivant
  }

  // Chaque point au milieu de sa période ; deux points trop proches montent d'un cran.
  const points = periodes
    .map((x) => {
      const t0 = date(x.p.debut).getTime()
      const t1 = date(x.p.fin).getTime() + JOUR_MS
      return { ...x, gauche: pct(t0), largeur: Math.max(pct(t1) - pct(t0), 0.3), milieu: pct((t0 + t1) / 2) }
    })
    .sort((a, b) => a.milieu - b.milieu)
  const derniers = []
  for (const pt of points) {
    let cran = 0
    while (derniers[cran] !== undefined && pt.milieu - derniers[cran] < 3.6) cran++
    derniers[cran] = pt.milieu
    pt.cran = cran
  }

  const tJour = date(aujourdhui).getTime()
  const jourVisible = tJour >= debut && tJour < fin

  return (
    <section className="wrap frise" aria-label="Frise des événements de l’année">
      <div className="frise-piste">
        {mois.map((m, i) => (
          <span
            key={m.t}
            className={'frise-mois' + (i % 2 ? ' impair' : '')}
            style={{ left: `${m.gauche}%`, width: `${m.largeur}%` }}
          >
            <span className="frise-mois-nom">
              {MOIS_COURT.format(m.t).replace('.', '')}
              {m.janvier && <b> {new Date(m.t).getUTCFullYear()}</b>}
            </span>
          </span>
        ))}

        {jourVisible && (
          <span className="frise-jour" style={{ left: `${pct(tJour + JOUR_MS / 2)}%` }}>
            <span>aujourd’hui</span>
          </span>
        )}

        {points.map(({ e, p, etat, gauche, largeur, milieu, cran }) => {
          const vedette = e.nouveaux?.[0] || enParFr.get(e.pokemon)
          const classe = etat + (ouvert?.slug === e.slug ? ' ouvert' : '')
          const position = { '--gauche': `${gauche}%`, '--largeur': `${largeur}%`, '--milieu': `${milieu}%`, '--cran': cran }
          return (
            <Fragment key={e.slug + p.debut}>
              {/* La barre de la durée, sur l'axe ; la pastille, au-dessus, porte le survol et le clic. */}
              <span className={'frise-barre ' + classe} style={position} />
              <Tooltip
                title={
                  <span className="bulle-tete">
                    <strong>{e.fr || e.en}</strong>
                    <span className="bulle-en">{majuscule(libelleDates(p))}</span>
                  </span>
                }
                mouseEnterDelay={0.1}
                classNames={{ root: 'bulle-objet' }}
              >
                <button
                  type="button"
                  className={'frise-point ' + classe}
                  style={position}
                  aria-label={`${e.fr || e.en}, ${libelleDates(p)}`}
                  aria-pressed={ouvert?.slug === e.slug}
                  onClick={() => ouvrir(ouvert?.slug === e.slug ? null : e.slug)}
                >
                  <span className="frise-tige" />
                  <span className="frise-pastille">
                    <img src={urlSpritePokemon(spritePokemon(vedette))} alt="" />
                  </span>
                </button>
              </Tooltip>
            </Fragment>
          )
        })}
      </div>
    </section>
  )
}

/** La bulle d'un événement : tout ce que la vignette ne dit pas. */
function BulleEvenement({ e, etat }) {
  const nouveaux = e.nouveaux || []
  return (
    <div className="bulle-evenement">
      <span className="bulle-tete">
        <strong>{e.fr || e.en}</strong>
        {e.fr && <span className="bulle-en">{e.en}</span>}
      </span>
      <p className="bulle-evenement-dates">
        <span className={'evenement-statut ' + etat}>{FR_STATUT[etat]}</span>
        {libelleDatesEvenement(e)}
      </p>

      <p className="bulle-evenement-titre">
        {nouveaux.length
          ? `${nouveaux.length > 1 ? `${nouveaux.length} Pokémon` : 'Pokémon'} à rencontrer`
          : e.prochainement
            ? `Pokémon à l’honneur : ${e.pokemon}`
            : 'Pokémon à l’honneur — aucun nouveau Pokémon'}
      </p>
      <ul className="liste-aliments">
        {(nouveaux.length ? nouveaux : [enParFr.get(e.pokemon)].filter(Boolean)).map((nom) => (
          <li key={nom}>
            <img src={urlSpritePokemon(spritePokemon(nom))} alt="" width="22" height="22" />
            {frPokemon(nom)}
          </li>
        ))}
      </ul>

      <p className="bulle-evenement-titre">
        {e.objets.length
          ? `${e.objets.length} objet${e.objets.length > 1 ? 's' : ''} événementiel${e.objets.length > 1 ? 's' : ''}`
          : e.prochainement
            ? 'Objets pas encore connus'
            : 'Aucun objet événementiel relevé'}
      </p>
      {e.objets.length > 0 && (
        <ul className="liste-aliments">
          {e.objets.map((nom) => (
            <li key={nom}>
              <img src={urlSpriteObjet(spriteObjet(nom))} alt="" width="22" height="22" />
              {frObjet(nom)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * Le volet de détail d'un événement : ses images, ses dates, ses Pokémon et ses objets —
 * ceux-ci cliquables, et à ajouter à la liste de courses.
 */
function DetailEvenement({ e, etat }) {
  const navigate = useNavigate()
  const images = imagesEvenement(e.slug)
  const nouveaux = e.nouveaux || []
  const vedette = nouveaux.length ? null : enParFr.get(e.pokemon)
  return (
    <div className="detail-evenement">
      {images.length > 0 && (
        <Image.PreviewGroup items={images}>
          <div className="detail-galerie">
            {images.map((url, i) => (
              <Image
                key={url}
                rootClassName={i === 0 ? 'detail-image-phare' : 'detail-vignette'}
                src={url}
                alt=""
                preview={{ mask: i === 0 ? 'Agrandir' : null }}
              />
            ))}
          </div>
        </Image.PreviewGroup>
      )}

      {/* Sans dates, la pastille « Prochainement » plus bas suffit. */}
      {e.periodes.length > 0 && (
        <p className="evenement-mois">{libelleMois(periodesAffichees(e.periodes))}</p>
      )}
      <h2 className="detail-titre">{e.fr || e.en}</h2>
      {e.fr && <p className="detail-en">{e.en}</p>}
      <p className="detail-dates">
        <span className={'evenement-statut ' + etat}>{FR_STATUT[etat]}</span>
        {libelleDatesEvenement(e)}
      </p>

      {e.description && <p className="detail-description">{e.description}</p>}
      {e.source && (
        <p className="detail-note">
          Source :{' '}
          <a href={e.source} target="_blank" rel="noreferrer">
            {new URL(e.source).hostname.replace(/^www\./, '')}
          </a>
        </p>
      )}
      {e.conditions?.length > 0 && (
        <section className="detail-bloc">
          <h3 className="etiquette">Pour participer</h3>
          <ul className="detail-conditions">
            {e.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="detail-bloc">
        <h3 className="etiquette">
          {nouveaux.length
            ? `${nouveaux.length > 1 ? `${nouveaux.length} Pokémon` : 'Pokémon'} à rencontrer`
            : 'Pokémon à l’honneur'}
        </h3>
        <div className="chips">
          {(nouveaux.length ? nouveaux : [vedette].filter(Boolean)).map((nom) => (
            <VignettePokemon
              key={nom}
              nom={nom}
              onClick={() => navigate(`/pokedex/${encodeURIComponent(nom)}`)}
            />
          ))}
        </div>
        {!nouveaux.length && !vedette && e.prochainement && (
          <p className="detail-note">{e.pokemon} n’est pas encore dans le Pokédex de l’appli.</p>
        )}
        {!nouveaux.length && !e.prochainement && (
          <p className="detail-note">Cet événement ne fait arriver aucun nouveau Pokémon.</p>
        )}
      </section>

      <section className="detail-bloc">
        <h3 className="etiquette">
          {e.objets.length
            ? `${e.objets.length} objet${e.objets.length > 1 ? 's' : ''} événementiel${e.objets.length > 1 ? 's' : ''}`
            : 'Objets événementiels'}
        </h3>
        {e.objets.length ? (
          <div className="chips">
            {e.objets.map((nom) => (
              <VignetteObjet
                key={nom}
                nom={nom}
                panier
                onClick={() => navigate(`/objet/${encodeURIComponent(nom)}`)}
              />
            ))}
          </div>
        ) : (
          <p className="detail-note">
            {e.prochainement
              ? 'Pas encore connus : ils seront ajoutés quand l’événement sera annoncé.'
              : `Aucun nouvel objet relevé${etat === 'termine' ? '.' : ' — la liste peut encore s’allonger.'}`}
          </p>
        )}
      </section>
    </div>
  )
}

/**
 * Les événements du jeu dans l'ordre chronologique : pour chacun, son image phare et son
 * nom ; le survol résume le reste, le clic l'ouvre en détail dans un volet à droite (cf.
 * scripts/importer-serebii-evenements.mjs pour les données).
 */
export default function EvenementsPage() {
  // L'événement ouvert est dans l'adresse (`?e=<slug>`) : un lien partagé rouvre le volet,
  // et « précédent » le referme.
  const [params, setParams] = useSearchParams()
  // La date du jour à l'heure locale, au format des données : `2026-12-12`.
  const aujourdhui = new Date().toLocaleDateString('sv-SE')
  const nbObjets = evenements.reduce((n, e) => n + e.objets.length, 0)
  // Ceux qui n'ont pas encore de dates ferment la marche.
  const chronologiques = [...evenements].sort((a, b) =>
    !a.debut || !b.debut ? !a.debut - !b.debut : a.debut.localeCompare(b.debut),
  )
  const ouvert = evenements.find((e) => e.slug === params.get('e')) || null
  const ouvrir = (slug) => setParams(slug ? { e: slug } : {})

  // Fiche ouverte, la vue prend la hauteur qui reste sous le titre, sans faire défiler la
  // page : c'est la liste et la fiche qui défilent, chacune dans sa colonne. Recalculée
  // quand la fenêtre change de taille.
  const cadre = useRef(null)
  useLayoutEffect(() => {
    const el = cadre.current
    if (!el || !ouvert) return
    const ajuster = () => {
      const haut = el.getBoundingClientRect().top + window.scrollY
      el.style.setProperty('--hauteur-cadre', `${Math.max(420, window.innerHeight - haut - 16)}px`)
    }
    ajuster()
    window.addEventListener('resize', ajuster)
    return () => window.removeEventListener('resize', ajuster)
  }, [ouvert])

  // D'une fiche à l'autre, la liste seule défile vers la vignette choisie si elle est cachée.
  useEffect(() => {
    const liste = cadre.current?.querySelector('.evenements')
    const choisi = liste?.querySelector('.evenement.ouvert')
    if (!liste || !choisi) return
    // La liste est positionnée (cf. CSS) : `offsetTop` se compte depuis son haut.
    const haut = choisi.offsetTop
    if (haut < liste.scrollTop || haut + choisi.offsetHeight > liste.scrollTop + liste.clientHeight)
      liste.scrollTo({ top: haut - 8, behavior: 'smooth' })
  }, [ouvert])

  return (
    <>
      <div className="wrap page-tete">
        <div>
          <p className="etiquette">Événements</p>
          <h1>{evenements.length} événements</h1>
          <p className="liste-chapeau">
            Les événements du jeu, du premier au dernier. Survolez-en un pour un aperçu,
            cliquez pour le détail : images, Pokémon et objets — {nbObjets} en tout.
          </p>
        </div>
      </div>

      <Frise evenements={evenements} aujourdhui={aujourdhui} ouvert={ouvert} ouvrir={ouvrir} />

      {/* Comme le volet de détails de l'Explorateur : la liste à gauche, la fiche de
          l'événement choisi à droite, qui reste en vue pendant qu'on parcourt la liste. */}
      <div ref={cadre} className={'wrap evenements-cadre' + (ouvert ? ' avec-details' : '')}>
        <ol className="evenements">
          {chronologiques.map((e) => {
            const etat = statut(e.periodes, aujourdhui)
            const image = imagesEvenement(e.slug)[0] || spriteVedette(e)
            const banniere = !!imagesEvenement(e.slug)[0]
            return (
              <Tooltip
                key={e.slug}
                title={<BulleEvenement e={e} etat={etat} />}
                mouseEnterDelay={0.35}
                placement="bottom"
                classNames={{ root: 'bulle-objet bulle-large' }}
              >
                <li className={'evenement ' + etat + (ouvert?.slug === e.slug ? ' ouvert' : '')}>
                  <button
                    type="button"
                    className="evenement-bouton"
                    aria-pressed={ouvert?.slug === e.slug}
                    onClick={() => ouvrir(ouvert?.slug === e.slug ? null : e.slug)}
                  >
                    <span className={'evenement-image' + (banniere ? '' : ' sans-image')}>
                      {/* Sans image, le Pokémon de l'événement en tient lieu ; sans sprite
                          (pas encore dans notre Pokédex), une étoile. */}
                      {image ? <img src={image} alt="" loading="lazy" /> : <IconeEtoile className="evenement-etoile" />}
                    </span>
                    <span className="evenement-legende">
                      <span className="evenement-mois">{libelleMois(periodesAffichees(e.periodes))}</span>
                      <span className="evenement-nom">{e.fr || e.en}</span>
                    </span>
                  </button>
                </li>
              </Tooltip>
            )
          })}
        </ol>

        {ouvert && (
          <aside className="volet-details" aria-label={`Détails : ${ouvert.fr || ouvert.en}`}>
            <button
              type="button"
              className="volet-fermer"
              aria-label="Fermer les détails"
              onClick={() => ouvrir(null)}
            >
              <CloseOutlined />
            </button>
            <DetailEvenement key={ouvert.slug} e={ouvert} etat={statut(ouvert.periodes, aujourdhui)} />
          </aside>
        )}
      </div>
    </>
  )
}
