import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Checkbox, Input, Segmented, Select } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import { ICONE_DEX, ICONE_HABITAT, ICONE_VILLE, IconeSpecialite, IconeVague } from '../components/Icones'
import { VignettePokemon } from '../components/Vignette'
import { IconeType } from '../components/PastilleType'
import { NoteOrigineVilles, PanneauSauvegardeVilles, TeteVille, teinteVille } from '../components/Villes'
import {
  FR_DEX,
  FR_HABITAT,
  FR_TYPE,
  comparerParNumero,
  frPokemon,
  ileNuageUniquement,
  pokemon,
  pokemonParNom,
  specialitesUtilisees,
  typesUtilises,
} from '../data'
import { TAILLES, tailleDe } from '../data/tailles'
import { vaSousLEau } from '../data/sousLEau'
import { VILLES, cleVilleValide } from '../data/villes'
import {
  attribuerVille,
  cleVilleDe,
  nomVille,
  pokemonParVille,
  reinitialiserVille,
  useAttributions,
  useNomsVilles,
  villeDe,
} from '../utils/villesStorage'

import { correspond, normaliser } from '../utils/recherche'
import './PokedexPage.css'

const TRIS = [
  { value: 'numero', label: 'Numéro' },
  { value: 'nom', label: 'Nom' },
]

/** Les six habitats, dans l'ordre des paires (clair/sombre, humide/sec, chaud/froid). */
const HABITATS = ['Bright', 'Dark', 'Humid', 'Dry', 'Warm', 'Cool']

const fiche = (n) => pokemonParNom.get(n)

/**
 * Les filtres de la liste, décrits une fois : leur clé dans l'adresse, comment ils trient,
 * comment ils se nomment dans le résumé, et — pour ceux qui ont des options — la ou les
 * valeurs d'un Pokémon, qui servent à compter chaque option.
 */
const FILTRES = [
  {
    cle: 'dex',
    nom: 'dex',
    titre: 'Pokédex',
    garde: (n, v) => (fiche(n)?.dex || 'principal') === v,
    valeurDe: (n) => [fiche(n)?.dex || 'principal'],
    libelle: (v) => FR_DEX[v] || v,
  },
  {
    cle: 'ville',
    nom: 'ville',
    titre: 'Ville',
    garde: (n, v, parVille) => (parVille[v] || []).includes(n),
    valeurDe: (n, attributions) => (ileNuageUniquement(n) ? [] : [cleVilleDe(attributions, n)]),
    libelle: (v, noms) => nomVille(noms, v),
  },
  {
    cle: 'env',
    nom: 'habitat',
    titre: 'Environnement',
    garde: (n, v) => fiche(n)?.habitat === v,
    valeurDe: (n) => [fiche(n)?.habitat],
    libelle: (v) => FR_HABITAT[v] || v,
  },
  {
    cle: 'type',
    nom: 'type',
    titre: 'Type',
    garde: (n, v) => !!fiche(n)?.types?.includes(v),
    valeurDe: (n) => fiche(n)?.types || [],
    libelle: (v) => FR_TYPE[v] || v,
  },
  {
    cle: 'specialite',
    nom: 'specialite',
    titre: 'Spécialité',
    garde: (n, v) => !!fiche(n)?.specialites?.includes(v),
    valeurDe: (n) => fiche(n)?.specialites || [],
    libelle: (v) => v,
  },
  {
    cle: 'taille',
    nom: 'taille',
    titre: 'Taille',
    garde: (n, v) => tailleDe(n) === v,
    valeurDe: (n) => [tailleDe(n)],
    libelle: (v) => TAILLES.find((t) => t.cle === v)?.libelle || v,
  },
  {
    cle: 'eau',
    nom: 'sousLEau',
    titre: 'Sous l’eau',
    garde: (n) => vaSousLEau(n),
    libelle: () => 'oui',
  },
]

/** Les filtres d'après l'adresse ; une valeur inconnue (lien ancien, ville renommée) est ignorée. */
function lireFiltres(params) {
  const valeur = (cle, valides) => {
    const v = params.get(cle)
    return v && valides(v) ? v : null
  }
  return {
    dex: valeur('dex', (v) => v in FR_DEX),
    ville: valeur('ville', cleVilleValide),
    habitat: valeur('env', (v) => HABITATS.includes(v)),
    type: valeur('type', (v) => typesUtilises.includes(v)),
    specialite: valeur('specialite', (v) => specialitesUtilisees.includes(v)),
    taille: valeur('taille', (v) => TAILLES.some((t) => t.cle === v)),
    sousLEau: params.get('eau') === '1',
    tri: valeur('tri', (v) => TRIS.some((t) => t.value === v)) || 'numero',
    voirVilles: params.get('villes') === '1',
    // Ce qu'était la page Villes : la grille découpée en une section par ville.
    grouper: params.get('grouper') === 'ville',
  }
}

/** Les réglages communs des sélecteurs de filtre : compacts, effaçables, cherchables au texte. */
const selectCommun = {
  allowClear: true,
  popupMatchSelectWidth: false,
  optionFilterProp: 'texte',
  className: 'filtre-select',
}

/** Une option de filtre : son icône, son libellé, et combien de Pokémon elle donnerait. */
function Option({ classe = '', icone, n = 0, children }) {
  return (
    <span className={'option-specialite ' + classe + (n ? '' : ' option-vide')}>
      {icone}
      {children}
      <span className="option-compte">{n}</span>
    </span>
  )
}

/**
 * Les Pokémon de Pokopia, filtrables par Pokédex (principal, bassin, Déclic Déco, événement),
 * ville, habitat, type et spécialité.
 *
 * La ville suit le rattachement déduit ou relevé (cf. data/villes.js), réattributions du joueur comprises ;
 * les Pokémon de l'Île-Nuage n'habitent aucune ville et sortent donc de ce filtre.
 *
 * « Grouper par ville » découpe la grille en une section par ville (ce qu'était la page
 * Villes) : on y renomme sa ville, et on y voit d'où vient chaque rattachement.
 *
 * « Attribuer à une ville » fait de la grille une sélection : on filtre (un habitat, un
 * type, une recherche…), on coche, puis on envoie la sélection dans une ville en une fois. Les filtres servent justement à trouver d'un
 * coup tous ceux qui vont ensemble.
 */
export default function PokedexPage() {
  const navigate = useNavigate()
  // Les filtres vivent dans l'adresse : en revenant d'une fiche, on retrouve la liste telle
  // qu'on l'a laissée, et un lien peut viser une sélection (l'accueil envoie `?q=`, la page
  // Recettes `?specialite=`).
  const [params, setParams] = useSearchParams()
  const filtres = lireFiltres(params)
  const { dex, ville, habitat, type, specialite, taille, sousLEau, tri, voirVilles, grouper } = filtres
  const changer = (cle, valeur) =>
    setParams(
      (precedent) => {
        const suivant = new URLSearchParams(precedent)
        if (valeur === null || valeur === undefined || valeur === false || valeur === '') suivant.delete(cle)
        else suivant.set(cle, valeur === true ? '1' : valeur)
        return suivant
      },
      { replace: true },
    )
  const effacerFiltres = () =>
    setParams(
      (precedent) => {
        const suivant = new URLSearchParams(precedent)
        for (const f of FILTRES) suivant.delete(f.cle)
        suivant.delete('q')
        return suivant
      },
      { replace: true },
    )

  // La saisie reste locale pour ne pas ralentir la frappe ; l'adresse la suit.
  const [saisie, setSaisie] = useState(() => params.get('q') || '')
  const q = params.get('q') || ''
  useEffect(() => setSaisie(q), [q])
  const chercher = (texte) => {
    setSaisie(texte)
    changer('q', texte)
  }

  const attributions = useAttributions()
  const nomsVilles = useNomsVilles()
  const parVille = useMemo(() => pokemonParVille(attributions), [attributions])

  const [attribution, setAttribution] = useState(false)
  const [selection, setSelection] = useState(() => new Set())
  const [message, setMessage] = useState('')
  // Le sélecteur de destination est un ordre, pas un état, et
  // doit se refermer une fois la sélection envoyée.
  const [destinationOuverte, setDestinationOuverte] = useState(false)

  const saisieDifferee = useDeferredValue(saisie)
  const terme = normaliser(saisieDifferee.trim())

  /** Les Pokémon qui passent tous les filtres, sauf celui qu'on nomme : de quoi compter ce
   *  que chaque option de ce filtre donnerait, compte tenu des autres. */
  const filtrer = useMemo(
    () => (sauf) => {
      let noms = pokemon.map((p) => p.en)
      for (const f of FILTRES) {
        if (f.cle === sauf || !filtres[f.nom]) continue
        noms = noms.filter((n) => f.garde(n, filtres[f.nom], parVille))
      }
      if (terme) noms = noms.filter((n) => correspond(terme, n, frPokemon(n)))
      return noms
    },
    // `filtres` est un objet neuf à chaque rendu : on dépend de ses valeurs.
    [terme, dex, ville, habitat, type, specialite, taille, sousLEau, parVille],
  )

  const liste = useMemo(() => {
    const noms = filtrer(null)
    if (tri === 'nom') noms.sort((a, b) => frPokemon(a).localeCompare(frPokemon(b), 'fr'))
    else noms.sort(comparerParNumero)
    return noms
  }, [filtrer, tri])

  /** Pour chaque filtre, combien de Pokémon donnerait chacune de ses options. */
  const comptes = useMemo(() => {
    const sortie = {}
    for (const f of FILTRES) {
      if (!f.valeurDe) continue
      const compte = {}
      for (const n of filtrer(f.cle)) for (const v of f.valeurDe(n, attributions)) compte[v] = (compte[v] || 0) + 1
      sortie[f.cle] = compte
    }
    return sortie
  }, [filtrer, attributions])

  const actifs = FILTRES.filter((f) => filtres[f.nom])
  const nbActifs = actifs.length

  /** Groupé par ville : une section par ville, dans l'ordre de l'île, puis l'Île-Nuage. Sans
   *  filtre ni recherche, les villes vides restent, pour qu'on puisse y envoyer du monde. */
  const sections = useMemo(() => {
    if (!grouper) return []
    const parCle = new Map(VILLES.map((v) => [v.cle, []]))
    const nuage = []
    for (const n of liste) {
      if (ileNuageUniquement(n)) nuage.push(n)
      else parCle.get(cleVilleDe(attributions, n))?.push(n)
    }
    const tout = !nbActifs && !terme
    return [
      ...VILLES.map((v) => ({ cle: v.cle, ville: v, liste: parCle.get(v.cle), total: parVille[v.cle]?.length || 0 })),
      { cle: 'nuage', ville: null, liste: nuage, total: pokemon.filter((p) => ileNuageUniquement(p.en)).length },
    ].filter((s) => s.liste.length || (tout && s.ville))
  }, [grouper, liste, attributions, parVille, terme, nbActifs])

  /** Les rattachements encore déduits de l'habitat idéal : ce qu'il reste à vérifier. */
  const nbDeduits = useMemo(
    () =>
      pokemon.filter((p) => !ileNuageUniquement(p.en) && villeDe(attributions, p.en).source === 'habitat').length,
    [attributions],
  )
  const nbHabitants = pokemon.length - pokemon.filter((p) => ileNuageUniquement(p.en)).length
  const [sauvegarde, setSauvegarde] = useState(false)

  /** Une vignette : sa fiche au clic, ou la sélection en mode attribution. */
  const vignette = (nom) => {
    // L'Île-Nuage n'est pas une ville : rien à y attribuer.
    const choisissable = attribution && !ileNuageUniquement(nom)
    const source = grouper && !ileNuageUniquement(nom) ? villeDe(attributions, nom).source : null
    return (
      <VignettePokemon
        key={nom}
        nom={nom}
        trouve={!!terme}
        selectionne={choisissable && selection.has(nom)}
        note={source === 'perso' ? 'réattribué' : source === 'habitat' ? 'déduit' : ''}
        iconeVille={voirVilles && !grouper && !ileNuageUniquement(nom) ? cleVilleDe(attributions, nom) : ''}
        onClick={() => (choisissable ? basculer(nom) : navigate(`/pokedex/${encodeURIComponent(nom)}`))}
      />
    )
  }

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

  return (
    <>
      <div className="wrap page-tete">
        <div>
          <p className="etiquette">Pokédex</p>
          <h1>{pokemon.length} Pokémon</h1>
          <p className="liste-chapeau">
            Tous les Pokémon de l’île, des quatre Pokédex. Filtrez par ville, environnement, type
            ou spécialité ; chaque fiche donne ses préférences, ses objets les plus utiles et
            ses meilleurs colocataires.
          </p>
        </div>
        <div className="liste-actions">
          <button
            type="button"
            className="ghost-btn"
            aria-expanded={sauvegarde}
            onClick={() => setSauvegarde((v) => !v)}
            title="Sauvegarder ou restaurer vos réattributions de ville et le nom de votre ville"
          >
            Exporter / importer les villes
          </button>
        </div>
      </div>

      <div className="controls">
        <div className="wrap controls-inner">
          <div className="field">
            <Input
              allowClear
              size="large"
              value={saisie}
              onChange={(e) => chercher(e.target.value)}
              placeholder="Chercher un Pokémon, en français ou en anglais…"
              aria-label="Chercher un Pokémon"
            />
          </div>
          <span className="tri-groupe">
            <span className="tri-libelle" id="tri-libelle">
              Trié par
            </span>
            <Segmented
              options={TRIS}
              value={tri}
              onChange={(t) => changer('tri', t === 'numero' ? null : t)}
              size="large"
              aria-labelledby="tri-libelle"
            />
          </span>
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
        </div>

        {/* Les filtres, sur leur propre rangée : chaque option dit combien de Pokémon elle
            donnerait avec les autres filtres déjà posés. */}
        <div className="wrap filtres-pokedex" role="group" aria-label="Filtres">
          <Select
            {...selectCommun}
            value={dex}
            onChange={(v) => changer('dex', v)}
            placeholder="Pokédex"
            aria-label="Filtrer par Pokédex"
            options={Object.entries(FR_DEX).map(([valeur, libelle]) => {
              const IconeDex = ICONE_DEX[valeur]
              return {
                value: valeur,
                texte: libelle,
                label: (
                  <Option classe={'dex-' + valeur} icone={IconeDex && <IconeDex />} n={comptes.dex?.[valeur]}>
                    {libelle}
                  </Option>
                ),
              }
            })}
          />
          <Select
            {...selectCommun}
            showSearch
            value={ville}
            onChange={(v) => changer('ville', v)}
            placeholder="Ville"
            aria-label="Filtrer par ville"
            options={VILLES.map((v) => {
              const IconeVil = ICONE_VILLE[v.cle]
              return {
                value: v.cle,
                texte: nomVille(nomsVilles, v.cle),
                label: (
                  <Option classe={'ville-' + v.cle} icone={IconeVil && <IconeVil />} n={comptes.ville?.[v.cle]}>
                    {nomVille(nomsVilles, v.cle)}
                  </Option>
                ),
              }
            })}
          />
          <Select
            {...selectCommun}
            value={habitat}
            onChange={(v) => changer('env', v)}
            placeholder="Environnement"
            aria-label="Filtrer par environnement"
            options={HABITATS.map((h) => {
              const IconeHab = ICONE_HABITAT[h]
              return {
                value: h,
                texte: FR_HABITAT[h],
                label: (
                  <Option classe={'hab-' + h} icone={<IconeHab />} n={comptes.env?.[h]}>
                    {FR_HABITAT[h]}
                  </Option>
                ),
              }
            })}
          />
          <Select
            {...selectCommun}
            showSearch
            value={type}
            onChange={(v) => changer('type', v)}
            placeholder="Type"
            aria-label="Filtrer par type"
            options={typesUtilises.map((t) => ({
              value: t,
              texte: FR_TYPE[t] || t,
              label: (
                <Option icone={<IconeType type={t} taille={18} />} n={comptes.type?.[t]}>
                  {FR_TYPE[t] || t}
                </Option>
              ),
            }))}
          />
          <Select
            {...selectCommun}
            showSearch
            value={specialite}
            onChange={(v) => changer('specialite', v)}
            placeholder="Spécialité"
            aria-label="Filtrer par spécialité"
            options={specialitesUtilisees.map((sp) => ({
              value: sp,
              texte: sp,
              label: (
                <Option icone={<IconeSpecialite nom={sp} />} n={comptes.specialite?.[sp]}>
                  {sp}
                </Option>
              ),
            }))}
          />
          <Select
            {...selectCommun}
            value={taille}
            onChange={(v) => changer('taille', v)}
            placeholder="Taille"
            aria-label="Filtrer par taille : grand (2×2 cases) ou normal"
            options={TAILLES.map((t) => ({
              value: t.cle,
              texte: t.libelle,
              label: <Option n={comptes.taille?.[t.cle]}>{t.libelle}</Option>,
            }))}
          />
          <button
            type="button"
            className={'bascule-filtre' + (sousLEau ? ' actif' : '')}
            aria-pressed={sousLEau}
            onClick={() => changer('eau', !sousLEau)}
            title="Les Pokémon qui vous suivent en plongée, à la nage ou en marchant au fond"
          >
            <IconeVague /> Va sous l’eau
          </button>

          <span className="filtres-affichage">
            <Checkbox checked={grouper} onChange={(e) => changer('grouper', e.target.checked ? 'ville' : null)}>
              Grouper par ville
            </Checkbox>
            <Checkbox
              checked={voirVilles}
              disabled={grouper}
              onChange={(e) => changer('villes', e.target.checked)}
            >
              Afficher les villes
            </Checkbox>
          </span>
        </div>

        {/* Ce qui filtre en ce moment, en clair, chaque filtre à un clic de disparaître. */}
        <div className="wrap filtres-resume" aria-live="polite">
          <span className="statut-pokedex">
            <strong>{liste.length}</strong> Pokémon{liste.length !== pokemon.length && ` sur ${pokemon.length}`}
          </span>
          {actifs.map((f) => (
            <button
              key={f.cle}
              type="button"
              className="filtre-actif"
              onClick={() => changer(f.cle, null)}
              aria-label={`Retirer le filtre ${f.titre} : ${f.libelle(filtres[f.nom], nomsVilles)}`}
            >
              <span className="filtre-actif-titre">{f.titre}</span>
              {f.libelle(filtres[f.nom], nomsVilles)}
              <CloseOutlined />
            </button>
          ))}
          {(actifs.length > 0 || q) && (
            <button type="button" className="mini-btn" onClick={effacerFiltres}>
              Tout effacer
            </button>
          )}
        </div>
      </div>

      <div className="wrap pokedex">
        {sauvegarde && <PanneauSauvegardeVilles />}

        {specialite && (
          <p className="note-source">
            Les spécialités couvrent tout le monde, sauf Ho-Oh, Kyogre, Lugia et Magicarpe, qui
            n’en ont pas.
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

        {grouper && <NoteOrigineVilles nbHabitants={nbHabitants} nbDeduits={nbDeduits} />}

        {liste.length || sections.length ? (
          grouper ? (
            sections.map((sec) => (
              <section key={sec.cle} className="ville-section" style={teinteVille(sec.ville?.cle)}>
                <TeteVille
                  ville={sec.ville}
                  noms={nomsVilles}
                  affiches={sec.liste.length}
                  total={sec.total}
                  deduits={sec.ville ? sec.liste.filter((n) => villeDe(attributions, n).source === 'habitat').length : 0}
                  perso={sec.ville ? sec.liste.filter((n) => villeDe(attributions, n).source === 'perso').length : 0}
                  onSelectionnerTout={
                    attribution && sec.ville
                      ? () => setSelection((precedent) => new Set([...precedent, ...sec.liste]))
                      : null
                  }
                />
                {sec.liste.length ? (
                  <div className="chips">{sec.liste.map(vignette)}</div>
                ) : (
                  <p className="ville-vide">Personne pour l’instant.</p>
                )}
              </section>
            ))
          ) : (
            <div className="chips">{liste.map(vignette)}</div>
          )
        ) : (
          <div className="vide">
            <p>Aucun Pokémon ne correspond à ces filtres. La recherche accepte le français et l’anglais.</p>
            {(actifs.length > 0 || q) && (
              <button type="button" className="ghost-btn" onClick={effacerFiltres}>
                Effacer les filtres
              </button>
            )}
          </div>
        )}
      </div>
    </>
  )
}
