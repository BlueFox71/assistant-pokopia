/**
 * Les cinq thèmes de tendance du DLC Déclic Déco (cf. scripts/importer-serebii-tendances.mjs)
 * et, pour chacun, ce qui le fait gagner : accessoires, objets à poser, papiers peints.
 *
 * Chaque entrée est résolue ici une fois pour toutes — nom affiché, vignette, lien —, la
 * page n'a plus qu'à filtrer.
 */

import fichier from './tendances.json'
import { methodes } from './methodes'
import { frObjet, spriteObjet } from './index'
import { urlSpriteMethode, urlSpriteObjet, urlSpriteTendance } from './images'

const methodeParNom = new Map(methodes.map((m) => [m.en, m]))

/** Une entrée du fichier -> { en, fr, url, lien, releve } prête à afficher. */
function resoudre(e) {
  if (e.type === 'objet') {
    return {
      en: e.en,
      fr: frObjet(e.en),
      url: urlSpriteObjet(spriteObjet(e.en)),
      lien: `/objet/${encodeURIComponent(e.en)}`,
      releve: true,
    }
  }
  if (e.type === 'methode') {
    const m = methodeParNom.get(e.en)
    return {
      en: e.en,
      fr: m?.fr || e.en,
      url: urlSpriteMethode(m),
      lien: m ? `/methodes?vue=toutes&famille=${m.famille}&q=${encodeURIComponent(m.fr || m.en)}` : null,
      releve: true,
    }
  }
  return { en: e.en, fr: e.fr || e.en, url: urlSpriteTendance(e.sprite), lien: null, releve: !!e.frReleve }
}

const trier = (liste) => liste.map(resoudre).sort((a, b) => a.fr.localeCompare(b.fr, 'fr'))

/** Les trois colonnes de la page, dans l'ordre où on les regarde. */
export const COLONNES = [
  { cle: 'accessoires', libelle: 'Accessoires', aide: 'À faire porter aux Pokémon : ce qui pèse le plus dans la note.' },
  { cle: 'objets', libelle: 'Objets', aide: 'À poser sur la scène. Au-delà de 4 exemplaires, un même objet ne compte plus.' },
  { cle: 'papiersPeints', libelle: 'Papiers peints', aide: 'Pour le sol de la scène. Les blocs du décor, eux, ne comptent pas.' },
]

/** Les thèmes, dans l'ordre de Starmilly : { cle, fr, en, accessoires, objets, papiersPeints }. */
export const THEMES = fichier.themes.map((t) => ({
  cle: t.cle,
  fr: t.fr,
  en: t.en,
  ...Object.fromEntries(COLONNES.map((c) => [c.cle, trier(t[c.cle])])),
}))
