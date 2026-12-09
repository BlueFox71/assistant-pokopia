import { useDeferredValue, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Input, Segmented, Select } from 'antd'
import { ICONE_HABITAT, IconeSpecialite } from '../components/Icones'
import { VignettePokemon } from '../components/Vignette'
import {
  FR_DEX,
  FR_HABITAT,
  FR_TYPE,
  comparerParNumero,
  frPokemon,
  ileNuageUniquement,
  pokemon,
  pokemonParNom,
  prefsParPokemon,
  specialitesUtilisees,
  typesUtilises,
} from '../data'
import { TAILLES, tailleDe } from '../data/tailles'
import { VILLES, cleVilleValide } from '../data/villes'
import {
  attribuerVille,
  nomVille,
  pokemonParVille,
  reinitialiserVille,
  useAttributions,
  useNomsVilles,
} from '../utils/villesStorage'

/** Les Pokémon que Pokébip type : les autres n'entrent dans aucun filtre de type. */
const nbTypes = pokemon.filter((p) => p.types?.length).length
import { correspond, normaliser } from '../utils/recherche'
import './PokedexPage.css'

const TRIS = [
  { value: 'numero', label: 'Numéro' },
  { value: 'nom', label: 'Nom' },
  { value: 'prefs', label: 'Préférences' },
]

/** Les six habitats, dans l'ordre des paires (clair/sombre, humide/sec, chaud/froid). */
const HABITATS = ['Bright', 'Dark', 'Humid', 'Dry', 'Warm', 'Cool']

/**
 * Les Pokémon de Pokopia, filtrables par Pokédex (principal, bassin, Déclic Déco, événement),
 * ville, habitat, type et spécialité.
 *
 * La ville suit le rattachement de la page Villes, réattributions du joueur comprises ;
 * les Pokémon de l'Île-Nuage n'habitent aucune ville et sortent donc de ce filtre.
 *
 * « Attribuer à une ville » fait de la grille une sélection, comme la réattribution de la
 * page Villes : on filtre (un habitat, un type, une recherche…), on coche, puis on envoie
 * la sélection dans une ville en une fois. Les filtres servent justement à trouver d'un
 * coup tous ceux qui vont ensemble.
 *
 * Le tri « Préférences » remonte les Pokémon les plus faciles à contenter — ceux qui
 * apprécient le plus de préférences différentes, donc le plus d'objets.
 */
export default function PokedexPage() {
  const navigate = useNavigate()
  // `?q=` comme point d'entrée, à l'image du catalogue : l'accueil y renvoie sa recherche.
  const [params] = useSearchParams()
  const [saisie, setSaisie] = useState(() => params.get('q') || '')
  const [tri, setTri] = useState('numero')
  const [habitat, setHabitat] = useState(null)
  const [type, setType] = useState(null)
  // `?specialite=` : la page Recettes y envoie qui chercher comme commis de cuisine.
  const [specialite, setSpecialite] = useState(() => params.get('specialite') || null)
  const [dex, setDex] = useState(null)
  const [taille, setTaille] = useState(null)
  // `?ville=` : même entrée que la spécialité, pour qu'un lien puisse cibler une ville.
  const [ville, setVille] = useState(() => {
    const cle = params.get('ville')
    return cleVilleValide(cle) ? cle : null
  })
  const attributions = useAttributions()
  const nomsVilles = useNomsVilles()
  const parVille = useMemo(() => pokemonParVille(attributions), [attributions])

  const [attribution, setAttribution] = useState(false)
  const [selection, setSelection] = useState(() => new Set())
  const [message, setMessage] = useState('')
  // Comme sur la page Villes : le sélecteur de destination est un ordre, pas un état, et
  // doit se refermer une fois la sélection envoyée.
  const [destinationOuverte, setDestinationOuverte] = useState(false)

  const saisieDifferee = useDeferredValue(saisie)
  const terme = normaliser(saisieDifferee.trim())

  const liste = useMemo(() => {
    let noms = pokemon.map((p) => p.en)
    if (dex) noms = noms.filter((n) => (pokemonParNom.get(n)?.dex || 'principal') === dex)
    if (ville) {
      const deLaVille = new Set(parVille[ville] || [])
      noms = noms.filter((n) => deLaVille.has(n))
    }
    if (habitat) noms = noms.filter((n) => pokemonParNom.get(n)?.habitat === habitat)
    if (type) noms = noms.filter((n) => pokemonParNom.get(n)?.types?.includes(type))
    if (specialite) noms = noms.filter((n) => pokemonParNom.get(n)?.specialites?.includes(specialite))
    if (taille) noms = noms.filter((n) => tailleDe(n) === taille)
    if (terme) noms = noms.filter((n) => correspond(terme, n, frPokemon(n)))

    if (tri === 'nom') noms.sort((a, b) => frPokemon(a).localeCompare(frPokemon(b), 'fr'))
    else if (tri === 'prefs')
      noms.sort(
        (a, b) =>
          (prefsParPokemon.get(b) || []).length - (prefsParPokemon.get(a) || []).length ||
          comparerParNumero(a, b),
      )
    else noms.sort(comparerParNumero)

    return noms
  }, [terme, tri, habitat, type, specialite, taille, dex, ville, parVille])

  /** Ce que la sélection peut prendre : l'Île-Nuage n'est pas une ville. */
  const selectionnables = useMemo(() => liste.filter((n) => !ileNuageUniquement(n)), [liste])

  const basculer = (nom) =>
    setSelection((precedent) => {
      const suivant = new Set(precedent)
      if (suivant.has(nom)) suivant.delete(nom)
      else suivant.add(nom)
      return suivant
    })

  const envoyer = (cle) => {
    const bouges = attribuerVille([...selection], cle)
    setMessage(
      bouges
        ? `${bouges} Pokémon attribué${bouges > 1 ? 's' : ''} à ${nomVille(nomsVilles, cle)}.`
        : `Rien à changer : cette sélection est déjà à ${nomVille(nomsVilles, cle)}.`,
    )
    setSelection(new Set())
    setDestinationOuverte(false)
  }

  const rendreDefaut = () => {
    const effaces = reinitialiserVille([...selection])
    setMessage(
      effaces
        ? `${effaces} réattribution${effaces > 1 ? 's' : ''} annulée${effaces > 1 ? 's' : ''}.`
        : 'Aucun de ces Pokémon n’avait été réattribué.',
    )
    setSelection(new Set())
  }

  /** Combien de Pokémon dans chacun des Pokédex — affiché dans le sélecteur. */
  const repartitionDex = useMemo(() => {
    const compte = {}
    for (const p of pokemon) compte[p.dex || 'principal'] = (compte[p.dex || 'principal'] || 0) + 1
    return compte
  }, [])

  /** Combien de Pokémon de chaque taille — affiché dans le sélecteur. */
  const repartitionTaille = useMemo(() => {
    const compte = {}
    for (const p of pokemon) compte[tailleDe(p.en)] = (compte[tailleDe(p.en)] || 0) + 1
    return compte
  }, [])

  const repartition = useMemo(() => {
    const compte = {}
    for (const p of pokemon) compte[p.habitat] = (compte[p.habitat] || 0) + 1
    return compte
  }, [])

  return (
    <>
      <div className="wrap page-tete">
        <div>
          <p className="etiquette">Pokédex</p>
          <h1>{pokemon.length} Pokémon</h1>
          <p className="liste-chapeau">
            Tous les Pokémon de l’île, des quatre Pokédex. Filtrez par ville, habitat, type
            ou spécialité ; chaque fiche donne ses préférences, ses objets les plus utiles et
            ses meilleurs colocataires.
          </p>
        </div>
      </div>

      <div className="controls">
        <div className="wrap controls-inner">
          <div className="field field-etroit">
            <Input
              allowClear
              size="large"
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Chercher un Pokémon…"
              aria-label="Chercher un Pokémon"
            />
          </div>
          <Select
            allowClear
            size="large"
            value={dex}
            onChange={setDex}
            placeholder="Pokédex"
            aria-label="Filtrer par Pokédex"
            style={{ minWidth: 250 }}
            popupMatchSelectWidth={false}
            options={Object.entries(FR_DEX).map(([valeur, libelle]) => ({
              value: valeur,
              label: `${libelle} (${repartitionDex[valeur] || 0})`,
            }))}
          />
          <Select
            allowClear
            size="large"
            value={ville}
            onChange={setVille}
            placeholder="Ville"
            aria-label="Filtrer par ville"
            style={{ minWidth: 170 }}
            options={VILLES.map((v) => ({
              value: v.cle,
              label: `${nomVille(nomsVilles, v.cle)} (${parVille[v.cle]?.length || 0})`,
            }))}
          />
          <Select
            allowClear
            size="large"
            value={type}
            onChange={setType}
            placeholder="Type"
            aria-label="Filtrer par type"
            style={{ minWidth: 130 }}
            options={typesUtilises.map((t) => ({ value: t, label: FR_TYPE[t] || t }))}
          />
          <Select
            allowClear
            size="large"
            value={specialite}
            onChange={setSpecialite}
            placeholder="Spécialité"
            aria-label="Filtrer par spécialité"
            style={{ minWidth: 165 }}
            options={specialitesUtilisees.map((s) => ({
              value: s,
              label: (
                <span className="option-specialite">
                  <IconeSpecialite nom={s} />
                  {s}
                </span>
              ),
            }))}
          />
          <Select
            allowClear
            size="large"
            value={taille}
            onChange={setTaille}
            placeholder="Taille"
            aria-label="Filtrer par taille : grand (2×2 cases) ou normal"
            style={{ minWidth: 120 }}
            popupMatchSelectWidth={false}
            options={TAILLES.map((t) => ({
              value: t.cle,
              label: `${t.libelle} (${repartitionTaille[t.cle] || 0})`,
            }))}
          />
          <Segmented options={TRIS} value={tri} onChange={setTri} size="large" />
          <button
            type="button"
            className={'ghost-btn' + (attribution ? ' primaire' : '')}
            aria-pressed={attribution}
            onClick={() => {
              setAttribution((v) => !v)
              setSelection(new Set())
              setMessage('')
            }}
          >
            {attribution ? 'Terminer l’attribution' : 'Attribuer à une ville'}
          </button>
          <span className="statut">{liste.length} Pokémon</span>
        </div>
      </div>

      <div className="wrap pokedex">
        <div className="habitats">
          <button
            type="button"
            className="bascule reset"
            aria-pressed={habitat === null}
            onClick={() => setHabitat(null)}
          >
            Tous les habitats <b>{pokemon.length}</b>
          </button>
          {HABITATS.map((h) => {
            const IconeHab = ICONE_HABITAT[h]
            return (
              <button
                key={h}
                type="button"
                className="bascule teintee"
                style={{
                  '--teinte': `var(--h-${h.toLowerCase()})`,
                  '--teinte-fond': `var(--h-${h.toLowerCase()}-fond)`,
                }}
                aria-pressed={habitat === h}
                onClick={() => setHabitat(habitat === h ? null : h)}
              >
                <IconeHab />
                {FR_HABITAT[h]} <b>{repartition[h] || 0}</b>
              </button>
            )
          })}
        </div>

        {(type || specialite) && (
          <p className="note-source">
            Les types viennent du Pokédex de Pokébip, qui couvre {nbTypes} des {pokemon.length} Pokémon : les
            autres — surtout des Pokémon aquatiques — n’apparaissent dans aucun filtre de
            type. Les spécialités couvrent tout le monde, sauf Ho-Oh, Kyogre, Lugia et
            Magicarpe, qui n’en ont pas.
          </p>
        )}

        {/* Hors de ce mode, la barre promettrait une action que le clic sur une vignette ne
            déclenche pas : il ouvre la fiche. */}
        {attribution && (
          <div className="barre-selection">
            <span className="barre-selection-compte">
              {selection.size
                ? `${selection.size} Pokémon sélectionné${selection.size > 1 ? 's' : ''}`
                : 'Cliquez les Pokémon à attribuer'}
            </span>
            <Select
              value={null}
              placeholder="Attribuer à…"
              aria-label="Ville de destination"
              disabled={!selection.size}
              style={{ minWidth: 210 }}
              open={destinationOuverte}
              onDropdownVisibleChange={setDestinationOuverte}
              onChange={envoyer}
              options={VILLES.map((v) => ({ value: v.cle, label: nomVille(nomsVilles, v.cle) }))}
            />
            <button
              type="button"
              className="mini-btn"
              disabled={!selectionnables.length}
              onClick={() => setSelection((precedent) => new Set([...precedent, ...selectionnables]))}
              title="Ajoute à la sélection tous les Pokémon affichés"
            >
              Sélectionner l’affichage ({selectionnables.length})
            </button>
            <button
              type="button"
              className="mini-btn"
              disabled={!selection.size}
              onClick={() => setSelection(new Set())}
            >
              Tout désélectionner
            </button>
            <button
              type="button"
              className="mini-btn"
              disabled={!selection.size}
              onClick={rendreDefaut}
              title="Rend à la sélection sa ville déduite, et efface vos réattributions"
            >
              Rendre la ville par défaut
            </button>
            {message && <span className="message-sauvegarde">{message}</span>}
          </div>
        )}

        {liste.length ? (
          <div className="chips">
            {liste.map((nom) => {
              // L'Île-Nuage n'est pas une ville : rien à y attribuer.
              const choisissable = attribution && !ileNuageUniquement(nom)
              return (
                <VignettePokemon
                  key={nom}
                  nom={nom}
                  trouve={!!terme}
                  selectionne={choisissable && selection.has(nom)}
                  onClick={() =>
                    choisissable ? basculer(nom) : navigate(`/pokedex/${encodeURIComponent(nom)}`)
                  }
                />
              )
            })}
          </div>
        ) : (
          <div className="vide">
            <p>
              Aucun Pokémon ne correspond
              {habitat ? ` à l’habitat ${FR_HABITAT[habitat].toLowerCase()}` : ''}. La recherche
              accepte le français et l’anglais.
            </p>
          </div>
        )}
      </div>
    </>
  )
}
