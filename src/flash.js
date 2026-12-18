import { POS_X } from './morceaux'

export const flash = { value: 0 }
export const etat = { debut: null }
export const defile = { cible: 0, lisse: 0 }
export const son = { intro: null }
// cx / cxl : position du carrousel sur téléphone (cible et valeur lissée)
export const choix = { actif: -1, dernier: 0, survol: -1, foc: 0, rects: [], cx: 0, cxl: 0 }

export function choisir(i) {
  choix.actif = i
  if (i >= 0) {
    choix.dernier = i
    choix.cx = POS_X[i]
  }
  window.dispatchEvent(new Event('ecran'))
}