import fichier from './sous-leau.json'

/**
 * Qui va sous l'eau : depuis la mise à jour 2.0, le joueur plonge (Plongée), et certains
 * Pokémon l'y suivent. Relevé de Serebii (cf. sous-leau.json), deux façons d'y être :
 *   - `nage` : nage librement, à toute profondeur ;
 *   - `fond` : n'y va qu'en marchant sur le fond.
 * Métamorph figure aussi sur la liste de Serebii, mais c'est l'avatar du joueur : il n'est
 * pas dans notre Pokédex.
 */
const parNom = new Map(Object.entries(fichier.pokemon))

/** `'nage'`, `'fond'`, ou `null` s'il ne va pas sous l'eau. */
export const sousLEauDe = (nom) => parNom.get(nom) || null

export const vaSousLEau = (nom) => parNom.has(nom)

export const FR_SOUS_LEAU = {
  nage: 'Nage sous l’eau',
  fond: 'Marche au fond de l’eau',
}

/** Ce que le libellé ne dit pas, pour une infobulle. */
export const DETAIL_SOUS_LEAU = {
  nage: 'Il vous suit en plongée et nage librement, à toute profondeur.',
  fond: 'Il vous suit en plongée, mais seulement en marchant sur le fond.',
}
