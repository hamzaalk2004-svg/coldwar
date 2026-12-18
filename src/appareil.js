// true sur téléphone / tablette (écran tactile ou petit écran)
export const MOBILE =
  matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700