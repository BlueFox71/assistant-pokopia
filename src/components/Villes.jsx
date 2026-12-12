import { useState } from 'react'
import { Input } from 'antd'
import { ICONE_VILLE, IconeNuage } from './Icones'
import { habitatsDeVille, nbOfficielles } from '../data/villes'
import { exporterVilles, importerVilles, nomVille, renommerVille } from '../utils/villesStorage'
import './Villes.css'

/**
 * Ce qui servait la page Villes, repris par le Pokédex quand il groupe par ville : l'en-tête
 * de chaque ville (nom modifiable, résumé, comptes), l'origine des rattachements, et la
 * sauvegarde des réattributions.
 */

/** Le style d'une section de ville : sa teinte, reprise par la bordure et le titre. */
export const teinteVille = (cle) =>
  cle ? { '--teinte': `var(--v-${cle})`, '--teinte-fond': `var(--v-${cle}-fond)` } : { '--teinte': 'var(--ink-3)' }

/**
 * L'en-tête d'une ville. Le nom est modifiable pour Ville-Nouvelle : c'est la ville que le
 * joueur bâtit, elle porte le nom qu'il lui a donné en jeu. Sans `ville`, c'est l'Île-Nuage,
 * qui n'est pas une ville et dont les Pokémon ne se réattribuent pas.
 *
 * @param ville      l'entrée de data/villes.js, ou null pour l'Île-Nuage
 * @param affiches   combien de ses Pokémon passent les filtres
 * @param total      combien elle en compte en tout
 * @param deduits    parmi les affichés, combien suivent la déduction par l'habitat idéal
 * @param perso      parmi les affichés, combien le joueur a réattribués
 * @param onSelectionnerTout  en attribution, ajoute ses Pokémon affichés à la sélection
 */
export function TeteVille({ ville, noms, affiches, total, deduits = 0, perso = 0, onSelectionnerTout }) {
  const IconeVil = ville ? ICONE_VILLE[ville.cle] : IconeNuage
  const habitats = ville ? habitatsDeVille(ville.cle) : []
  return (
    <header className="ville-tete">
      <h2 className="ville-nom">
        {IconeVil && <IconeVil />}
        {!ville ? (
          'Île-Nuage uniquement'
        ) : ville.personnalisable ? (
          <Input
            className="champ-ville"
            defaultValue={noms[ville.cle] || ''}
            placeholder={ville.nom}
            maxLength={40}
            aria-label="Nom de votre ville"
            onBlur={(e) => renommerVille(ville.cle, e.target.value)}
            onPressEnter={(e) => e.target.blur()}
          />
        ) : (
          nomVille(noms, ville.cle)
        )}
      </h2>
      <p className="ville-resume">
        {ville
          ? ville.resume +
            (habitats.length > 0
              ? ` Habitat${habitats.length > 1 ? 's' : ''} : ${habitats.join(', ').toLowerCase()}.`
              : '')
          : 'Ils ne vivent que sur une Île-Nuage : aucune ville ne les accueille.'}
      </p>
      <p className="ville-compte">
        {affiches !== total ? `${affiches} sur ${total} Pokémon` : `${total} Pokémon`}
        {deduits > 0 && ` · ${deduits} déduit${deduits > 1 ? 's' : ''}`}
        {perso > 0 && ` · ${perso} réattribué${perso > 1 ? 's' : ''} par vous`}
        {onSelectionnerTout && affiches > 0 && (
          <>
            {' · '}
            <button type="button" className="mini-btn" onClick={onSelectionnerTout}>
              sélectionner cette ville
            </button>
          </>
        )}
      </p>
    </header>
  )
}

/**
 * D'où vient la ville de chaque Pokémon. Aucune source ne publie la ville d'origine : le
 * dire est la seule façon d'être honnête, et c'est ce qui justifie la réattribution.
 */
export function NoteOrigineVilles({ nbHabitants, nbDeduits }) {
  return (
    <p className="note-source">
      {nbOfficielles > 0 && (
        <>
          <b>
            {nbOfficielles} rattachements sur {nbHabitants}
          </b>{' '}
          viennent d’une liste relevée en jeu, et les 52 entrées du bassin de leur Pokédex.{' '}
        </>
      )}
      Les {nbDeduits} restants sont <b>déduits de l’habitat idéal</b> — Terrassec est en plein
      soleil, Grisemer est un port humide, Collinangle est minérale, Flotîles-Millefeux porte ses
      mille feux — parce qu’aucune source ne publie la ville d’origine des Pokémon. Ils portent
      la mention « déduit » : c’est eux qu’il reste à corriger.
    </p>
  )
}

/** Exporter ou importer les réattributions et le nom de la ville du joueur, en JSON. */
export function PanneauSauvegardeVilles() {
  const [texte, setTexte] = useState(() => exporterVilles())
  const [message, setMessage] = useState('')
  return (
    <section className="panneau-sauvegarde">
      <h2 className="etiquette">Exporter / importer les réattributions</h2>
      <p className="indice">
        Vos déplacements et le nom que vous avez donné à votre ville, au format JSON :
        conservez-le quelque part. Un import <b>corrige</b> ce qui est déjà là — la réattribution
        la plus récente gagne, contrairement à l’import d’habitats qui n’écrase jamais rien.
      </p>
      <textarea
        className="zone-sauvegarde"
        value={texte}
        spellCheck={false}
        aria-label="Sauvegarde des réattributions de ville, au format JSON"
        onChange={(e) => setTexte(e.target.value)}
      />
      <div className="actions-sauvegarde">
        <button
          type="button"
          className="ghost-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(texte)
              setMessage('Copié dans le presse-papier.')
            } catch {
              setMessage('Copie impossible : sélectionnez le texte et copiez-le à la main.')
            }
          }}
        >
          Copier
        </button>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => {
            const r = importerVilles(texte)
            setMessage(
              r.erreur ||
                `${r.attributions} réattribution${r.attributions > 1 ? 's' : ''} appliquée${r.attributions > 1 ? 's' : ''}` +
                  (r.noms ? `, ${r.noms} ville renommée` : '') +
                  '.',
            )
          }}
        >
          Importer
        </button>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => {
            setTexte(exporterVilles())
            setMessage('')
          }}
        >
          Réafficher l’export
        </button>
        {message && <span className="message-sauvegarde">{message}</span>}
      </div>
    </section>
  )
}
