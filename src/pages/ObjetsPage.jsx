import { useDeferredValue, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Input, Segmented, Select } from 'antd'
import { ICONE_CATEGORIE, IconeCadre } from '../components/Icones'
import { VignetteFabrique, VignetteObjet } from '../components/Vignette'
import {
  FR_CATEGORIE,
  evenementParObjet,
  evenements,
  frObjet,
  objetParNom,
  objets,
  prefParSlug,
  prefsParObjet,
} from '../data'
import { FR_TYPE_OBJET, GROUPE_TYPE_OBJET, TYPES_OBJET, estMural } from '../data/categories'
import {
  FR_PERSONNALISATION,
  nbPersonnalisables,
  personnalisationDe,
  repartitionPersonnalisation,
  repeignable,
} from '../data/couleurs'
import { methodes } from '../data/methodes'
import { ORIGINES, origineDe } from '../data/origines'
import { typeDe, typeDeMethode } from '../data/types'
import { correspond, normaliser } from '../utils/recherche'
import './ObjetsPage.css'

const TRIS = [
  { value: 'nom', label: 'Nom' },
  { value: 'prefs', label: 'Préférences' },
  { value: 'pokemon', label: 'Pokémon' },
]

/** Les quatre catégories de confort, plus le cas — majoritaire — de celles qui n'en ont pas. */
const SANS_CONFORT = 'sans'

/**
 * Les filtres de personnalisation. « Repeignable » réunit les deux états qui acceptent la
 * peinture : c'est la question qu'on se pose, pas la distinction de Serebii entre un meuble
 * qui prend aussi les motifs et un qui n'en prend pas.
 */
const PERSONNALISATIONS = [
  { value: 'repeignable', label: 'Repeignable' },
  { value: 'motif+peinture', label: FR_PERSONNALISATION['motif+peinture'] },
  { value: 'motif', label: FR_PERSONNALISATION.motif },
  { value: 'aucune', label: FR_PERSONNALISATION.aucune },
  { value: 'inconnu', label: 'Non documenté' },
]

/**
 * Ce qui se fabrique sans être au catalogue : blocs, éléments de construction, papiers
 * peints, tapis, affiches, outils. Sans eux, la liste où l'on cherche « ce qui se fabrique
 * ou se ramasse » ignorait la moitié d'un chantier. Ils n'ont ni préférence, ni confort, ni
 * fiche — un clic ouvre leur méthode de fabrication.
 */
const FABRIQUES = methodes.filter((m) => !m.objet)

/** Leur type, du même jeu que celui des objets : bloc, construction, papier peint, affiche… */
const typeDeFabrique = typeDeMethode

/**
 * Calculés une fois : leur type, et s'ils s'accrochent au mur — les affiches, surtout. Un
 * bloc « Ornate wall » est un pan de mur, pas un objet qu'on y accroche.
 */
const INFOS_FABRIQUES = new Map(
  FABRIQUES.map((m) => {
    const type = typeDeFabrique(m)
    return [m, { type, mural: type !== 'bloc' && estMural(m.en) }]
  }),
)

/** Le filtre d'événement accepte un événement précis, ou tous à la fois. */
const TOUS_EVENEMENTS = 'tous'

/** « Pitrouille · octobre 2026 » : le jeu présente ses événements par leur Pokémon. */
const libelleEvenement = (e) =>
  `${e.pokemon} · ${new Date(e.debut).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`

/**
 * Le catalogue des objets : les 714 entrées de l'index, filtrables et triables, chacune
 * ouvrant sa fiche.
 *
 * L'index des préférences répond « quels objets pour cette préférence », la vue habitat
 * « quels objets pour ces Pokémon » — il manquait la liste elle-même, celle qu'on parcourt
 * quand on cherche un meuble par son nom ou son type, et désormais quand on veut savoir ce
 * que Smearguru peut repeindre.
 */
export default function ObjetsPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [saisie, setSaisie] = useState(() => params.get('q') || '')
  const [tri, setTri] = useState('nom')
  const [type, setType] = useState(null)
  // « Mur » se combine au type au lieu de le remplacer : une lampe murale est une lumière.
  const [murSeul, setMurSeul] = useState(false)
  const [confort, setConfort] = useState(null)
  const [personnalisation, setPersonnalisation] = useState(
    () => params.get('personnalisation') || null,
  )
  const [evenement, setEvenement] = useState(null)
  // `?origine=` : jeu de base, DLC 1, DLC 2 ou événement — pour qu'un lien cible une partie.
  const [origine, setOrigine] = useState(() => {
    const cle = params.get('origine')
    return ORIGINES.some((o) => o.cle === cle) ? cle : null
  })

  const saisieDifferee = useDeferredValue(saisie)
  const terme = normaliser(saisieDifferee.trim())

  /** Type de meuble et nombre de Pokémon contentés : calculés une fois, pas à chaque frappe. */
  const infos = useMemo(() => {
    const table = new Map()
    for (const objet of objets) {
      const slugs = prefsParObjet.get(objet.en) || []
      const vus = new Set()
      for (const slug of slugs) for (const p of prefParSlug.get(slug)?.pokemon || []) vus.add(p)
      table.set(objet.en, {
        type: typeDe(objet.en),
        mural: estMural(objet.en),
        nbPrefs: slugs.length,
        nbPokemon: vus.size,
      })
    }
    return table
  }, [])

  // « Mur » coché, chaque type ne compte que ses objets muraux : la bascule dit ce qu'on
  // obtiendrait en la cochant. Et réciproquement pour « Mur », au type choisi près.
  const parType = useMemo(() => {
    const compte = Object.fromEntries(TYPES_OBJET.map((t) => [t, 0]))
    for (const { type: t, mural } of [...infos.values(), ...INFOS_FABRIQUES.values()])
      if (!murSeul || mural) compte[t] = (compte[t] || 0) + 1
    return compte
  }, [infos, murSeul])
  const nbMuraux = useMemo(
    () =>
      [...infos.values(), ...INFOS_FABRIQUES.values()].filter(
        (i) => i.mural && (!type || i.type === type),
      ).length,
    [infos, type],
  )

  const parConfort = useMemo(() => {
    const compte = {}
    for (const objet of objets) {
      const cle = objet.categorie || SANS_CONFORT
      compte[cle] = (compte[cle] || 0) + 1
    }
    return compte
  }, [])

  const liste = useMemo(() => {
    let noms = objets.map((o) => o.en)
    if (type) noms = noms.filter((n) => infos.get(n).type === type)
    if (murSeul) noms = noms.filter((n) => infos.get(n).mural)
    if (confort)
      noms = noms.filter((n) =>
        confort === SANS_CONFORT
          ? !objetParNom.get(n)?.categorie
          : objetParNom.get(n)?.categorie === confort,
      )
    if (personnalisation)
      noms = noms.filter((n) => {
        const etat = personnalisationDe(n)
        if (personnalisation === 'repeignable') return repeignable(n)
        if (personnalisation === 'motif') return etat === 'motif'
        if (personnalisation === 'inconnu') return etat === null
        return etat === personnalisation
      })
    if (evenement)
      noms = noms.filter((n) =>
        evenement === TOUS_EVENEMENTS
          ? evenementParObjet.has(n)
          : evenementParObjet.get(n)?.slug === evenement,
      )
    if (origine) noms = noms.filter((n) => origineDe(n) === origine)
    if (terme) noms = noms.filter((n) => correspond(terme, n, frObjet(n)))

    // Ce qui se fabrique hors catalogue n'a ni confort, ni personnalisation documentée, ni
    // événement : il ne répond qu'aux filtres qui le laissent passer — « sans catégorie »,
    // « non documenté ».
    const avecFabriques =
      (!confort || confort === SANS_CONFORT) &&
      (!personnalisation || personnalisation === 'inconnu') &&
      !evenement
    const fabriques = avecFabriques
      ? FABRIQUES.filter(
          (m) =>
            (!type || INFOS_FABRIQUES.get(m).type === type) &&
            (!murSeul || INFOS_FABRIQUES.get(m).mural) &&
            (!origine || origineDe(m.en) === origine) &&
            (!terme || correspond(terme, m.en, m.fr || m.en)),
        )
      : []

    const entrees = [
      ...noms.map((nom) => ({ nom, fr: frObjet(nom), nbPrefs: infos.get(nom).nbPrefs, nbPokemon: infos.get(nom).nbPokemon })),
      ...fabriques.map((m) => ({ nom: m.en, fr: m.fr || m.en, nbPrefs: 0, nbPokemon: 0, fabrique: m })),
    ]
    const parNom = (a, b) => a.fr.localeCompare(b.fr, 'fr')
    if (tri === 'prefs') entrees.sort((a, b) => b.nbPrefs - a.nbPrefs || parNom(a, b))
    else if (tri === 'pokemon') entrees.sort((a, b) => b.nbPokemon - a.nbPokemon || parNom(a, b))
    else entrees.sort(parNom)

    return entrees
  }, [terme, tri, type, murSeul, confort, personnalisation, evenement, origine, infos])

  /** Combien d'objets — fabriqués hors catalogue compris — viennent de chaque origine. */
  const parOrigine = useMemo(() => {
    const compte = {}
    for (const nom of [...objets.map((o) => o.en), ...FABRIQUES.map((m) => m.en)])
      compte[origineDe(nom)] = (compte[origineDe(nom)] || 0) + 1
    return compte
  }, [])

  /** Combien d'objets répondent à chaque filtre de personnalisation — mis dans son libellé. */
  const comptePersonnalisation = (valeur) => {
    if (valeur === 'repeignable')
      return (repartitionPersonnalisation.peinture || 0) +
        (repartitionPersonnalisation['motif+peinture'] || 0)
    if (valeur === 'inconnu')
      return objets.length - Object.values(repartitionPersonnalisation).reduce((a, b) => a + b, 0)
    return repartitionPersonnalisation[valeur] || 0
  }

  return (
    <>
      <div className="wrap page-tete">
        <div>
          <p className="etiquette">Objets</p>
          <h1>{objets.length + FABRIQUES.length} objets</h1>
          <p className="liste-chapeau">
            Tout ce qui se fabrique ou se ramasse, blocs et constructions compris, dont{' '}
            {prefsParObjet.size} objets utiles à au moins une préférence. Ouvrez-en un pour
            savoir à quels Pokémon il plaît.
          </p>
        </div>
      </div>

      <div className="controls">
        <div className="wrap controls-inner">
          <div className="field">
            <Input
              allowClear
              size="large"
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Chercher un objet…"
              aria-label="Chercher un objet"
            />
          </div>
          <Select
            allowClear
            size="large"
            value={origine}
            onChange={(cle) => {
              setOrigine(cle)
              // Le jeu de base et les DLC n'ont pas d'objet d'événement : le filtre
              // d'événement ne pourrait que vider la liste.
              if (cle && cle !== 'evenement') setEvenement(null)
            }}
            placeholder="Origine"
            aria-label="Filtrer par origine : jeu de base, DLC ou événement"
            style={{ minWidth: 160 }}
            popupMatchSelectWidth={false}
            options={ORIGINES.map((o) => ({
              value: o.cle,
              label: `${o.libelle} (${parOrigine[o.cle] || 0})`,
            }))}
          />
          <Select
            allowClear
            size="large"
            value={confort}
            onChange={setConfort}
            placeholder="Confort"
            aria-label="Filtrer par catégorie de confort"
            style={{ minWidth: 170 }}
            options={[
              ...Object.entries(FR_CATEGORIE).map(([valeur, libelle]) => ({
                value: valeur,
                label: `${libelle} (${parConfort[valeur] || 0})`,
              })),
              { value: SANS_CONFORT, label: `Sans catégorie (${parConfort[SANS_CONFORT] || 0})` },
            ]}
          />
          <Select
            allowClear
            size="large"
            value={personnalisation}
            onChange={setPersonnalisation}
            placeholder="Personnalisation"
            aria-label="Filtrer par personnalisation"
            style={{ minWidth: 200 }}
            options={PERSONNALISATIONS.map(({ value, label }) => ({
              value,
              label: `${label} (${comptePersonnalisation(value)})`,
            }))}
          />
          {/* Un événement dont aucun objet n'est encore au catalogue reste visible, grisé :
              il existe, ses objets manquent seulement chez nous. */}
          <Select
            allowClear
            size="large"
            value={evenement}
            onChange={setEvenement}
            disabled={!!origine && origine !== 'evenement'}
            placeholder="Événement"
            aria-label="Filtrer par événement"
            style={{ minWidth: 230 }}
            popupMatchSelectWidth={false}
            options={[
              {
                value: TOUS_EVENEMENTS,
                label: `Tous les événements (${evenementParObjet.size})`,
              },
              // Un événement attendu, sans dates ni objets, n'a rien à filtrer.
              ...evenements.filter((e) => !e.prochainement).map((e) => ({
                value: e.slug,
                label: `${libelleEvenement(e)} (${e.objets.length})`,
                disabled: !e.objets.length,
              })),
            ]}
          />
          <span className="tri-groupe">
            <span className="tri-libelle" id="tri-objets">
              Trié par
            </span>
            <Segmented options={TRIS} value={tri} onChange={setTri} size="large" aria-labelledby="tri-objets" />
          </span>
          <span className="statut">{liste.length} objets</span>
        </div>
      </div>

      <div className="wrap objets">
        <div className="types">
          <button
            type="button"
            className="bascule reset"
            aria-pressed={type === null}
            onClick={() => setType(null)}
          >
            Tous les types <b>{murSeul ? nbMuraux : objets.length + FABRIQUES.length}</b>
          </button>
          {/* Une couleur par groupe de types — meubles, collection, fabrication, construction
              (cf. GROUPE_TYPE_OBJET) : elle tient lieu de séparateur entre les groupes. */}
          {TYPES_OBJET.map((t) => {
            const IconeCat = ICONE_CATEGORIE[t]
            return (
              <button
                key={t}
                type="button"
                className="bascule teintee"
                style={{
                  '--teinte': `var(--g-${GROUPE_TYPE_OBJET[t]})`,
                  '--teinte-fond': `var(--g-${GROUPE_TYPE_OBJET[t]}-fond)`,
                }}
                aria-pressed={type === t}
                onClick={() => setType(type === t ? null : t)}
              >
                <IconeCat />
                {FR_TYPE_OBJET[t]} <b>{parType[t] || 0}</b>
              </button>
            )
          })}
          <button
            type="button"
            className="bascule"
            aria-pressed={murSeul}
            title="Les objets qui s’accrochent au mur : calendrier, horloge murale, lampe murale…"
            onClick={() => setMurSeul((precedent) => !precedent)}
          >
            <IconeCadre />
            Mur <b>{nbMuraux}</b>
          </button>
        </div>

        <p className="note-source">
          Le pinceau marque les objets que Smearguru peut repeindre — les couleurs
          disponibles, identiques pour tous, sont sur la fiche de l’objet. Serebii n’en
          documente que {nbPersonnalisables} sur les {objets.length} : sa colonne « Colour »
          ne couvre que les meubles, pas les matériaux ni les revêtements. Un objet non
          marqué n’est donc pas forcément impossible à peindre.
        </p>

        {liste.length ? (
          <div className="chips">
            {liste.map(({ nom, fabrique, nbPrefs, nbPokemon }) =>
              fabrique ? (
                <VignetteFabrique
                  key={'methode:' + nom}
                  methode={fabrique}
                  libelle={FR_TYPE_OBJET[typeDeFabrique(fabrique)]}
                  rayon={typeDeFabrique(fabrique)}
                  trouve={!!terme}
                  onClick={() =>
                    navigate(
                      `/methodes?vue=toutes&famille=${fabrique.famille}&q=${encodeURIComponent(fabrique.fr || fabrique.en)}`,
                    )
                  }
                />
              ) : (
                <VignetteObjet
                  key={nom}
                  nom={nom}
                  trouve={!!terme}
                  nbPrefs={nbPrefs}
                  nomsPrefs={tri === 'pokemon' ? `${nbPokemon} Pokémon contentés` : ''}
                  pinceau={repeignable(nom)}
                  panier
                  onClick={() => navigate(`/objet/${encodeURIComponent(nom)}`)}
                />
              ),
            )}
          </div>
        ) : (
          <div className="vide">
            <p>
              Aucun objet ne correspond. La recherche accepte le français et l’anglais — les
              noms français sont une traduction maison, l’anglais est celui des guides.
            </p>
          </div>
        )}
      </div>
    </>
  )
}
