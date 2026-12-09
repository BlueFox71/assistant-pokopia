/**
 * D'où vient un objet : le jeu de base, une partie du Pass d'extension, ou un événement
 * (cf. scripts/importer-origines.mjs). Le fichier ne nomme que ce qui n'est pas du jeu de
 * base : tout le reste en est.
 */
import fichier from './origines.json'

/** Les origines, dans l'ordre de sortie, avec leur libellé. */
export const ORIGINES = [
  { cle: 'jeu', libelle: 'Jeu de base' },
  { cle: 'dlc1', libelle: 'DLC 1 – Fonds Bulleux' },
  { cle: 'dlc2', libelle: 'DLC 2 – Déclic Déco' },
  { cle: 'evenement', libelle: 'Événements' },
]

/** Nom anglais d'un objet (ou d'une méthode hors catalogue) -> une des clés d'ORIGINES. */
export const origineDe = (nom) => fichier.objets[nom] || 'jeu'
