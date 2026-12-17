export const flash = { value: 0 }
export const etat = { debut: null }
export const defile = { cible: 0, lisse: 0 }
export const son = { intro: null }
export const choix = { actif: -1, dernier: 0, survol: -1, foc: 0, rects: [] }
export function choisir(i) {
  choix.actif = i
  if (i >= 0) choix.dernier = i
  window.dispatchEvent(new Event('ecran'))
}