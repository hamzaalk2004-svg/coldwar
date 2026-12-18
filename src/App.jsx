import { Suspense, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import Ocean from './Ocean'
import Sky from './Sky'
import Pluie from './Pluie'
import Bateau from './Bateau'
import Bunker from './Bunker'
import Foudre from './Foudre'
import Entree from './Entree'
import Defilement from './Defilement'
import Hud from './Hud'
import Monde from './Monde'
import Aimant from './Aimant'
import Etiquettes from './Etiquettes'
import { etat, defile, choix } from './flash'
import { POS_X } from './morceaux'
import Liens from './Liens.jsx'
import Fps from './Fps'
import { MOBILE } from './appareil'

const sm = x => {
  const t = Math.min(Math.max(x, 0), 1)
  return t * t * (3 - 2 * t)
}
// étapes du voyage : position de la caméra et point regardé
const P1 = new Vector3(3.5, 2.4, 9), L1 = new Vector3(2.5, 1.2, 3)
const P2 = new Vector3(1.5, -14, 5), L2 = new Vector3(0, -22, -10)
const P3 = new Vector3(0, -21.2, -12), L3 = new Vector3(0, -21.6, -25)
const pos = new Vector3(), cible = new Vector3(), F = new Vector3(), LF = new Vector3()

function Camera() {
  useFrame(({ camera, clock, size }, dt) => {
    const t = clock.elapsedTime
    let k = 0
    if (etat.debut) {
      const s = Math.min((performance.now() - etat.debut) / 7000, 1)
      k = s * s * (3 - 2 * s)
    }
    defile.lisse += (defile.cible - defile.lisse) * Math.min(1, dt * 2.5)
    const p = defile.lisse
    const e1 = sm(p / 0.35), e2 = sm((p - 0.35) / 0.35), e3 = sm((p - 0.7) / 0.3)
    const ratio = size.width / size.height
    const portrait = ratio < 1 // téléphone : un tableau à la fois, qu'on fait défiler en glissant
    choix.cxl += (choix.cx - choix.cxl) * Math.min(1, dt * 6)
    P3.x = portrait ? choix.cxl : 0
    L3.x = P3.x
    P3.z = -24.9 + (portrait ? 7.5 : Math.min(12.9, Math.max(7, 12 / ratio)))

    pos.set(0, 9 - 5 * k + Math.sin(t * 0.7) * 0.5 * (1 - e1), 26 - 10 * k)
    cible.set(0, 3, 0)
    pos.lerp(P1, e1).lerp(P2, e2).lerp(P3, e3)
    cible.lerp(L1, e1).lerp(L2, e2).lerp(L3, e3)

    // zoom sur le tableau choisi
    choix.foc += ((choix.actif >= 0 ? 1 : 0) - choix.foc) * Math.min(1, dt * 3)
    if (choix.foc > 0.001) {
      const x = POS_X[Math.max(choix.dernier, 0)]
      pos.lerp(F.set(x, -21.6, portrait ? -19.3 : -21.5), choix.foc)
      cible.lerp(LF.set(x, -21.6, -24.9), choix.foc)
    }

    // fenêtre large mais basse ou étroite : on ajuste le champ pour voir les tableaux
    camera.fov = 55 + (portrait ? 0 : Math.min(40, Math.max(0, (1.6 - ratio) * 35))) * e3
    camera.updateProjectionMatrix()
    camera.position.copy(pos)
    camera.lookAt(cible)
    camera.rotation.z = Math.sin(t * 0.45) * 0.025 * (1 - e2)

    const css = document.documentElement.style
    css.setProperty('--p', p.toFixed(4))
    css.setProperty('--sous', (sm(-pos.y / 3) * (1 - 0.85 * e3)).toFixed(3))
    const idx = POS_X.reduce((m, x, n) => (Math.abs(x - choix.cxl) < Math.abs(POS_X[m] - choix.cxl) ? n : m), 0)
    document.body.dataset.carrousel = portrait ? '1' : '0'
    document.body.dataset.index = String(idx)
    document.body.dataset.stade = p < 0.35 ? '1' : p < 0.7 ? '2' : '3'
  })
  return null
}

export default function App() {
  const [dans, setDans] = useState(false) // true quand on est dans le monde d'un morceau
  return (
    <main className="scene">
      <Canvas frameloop={dans ? 'never' : 'always'} camera={{ position: [0, 9, 26], fov: 55 }} dpr={MOBILE ? [1, 1.25] : [1, 1.5]}>
        <Sky />
        <Ocean />
        <Pluie />
        <Suspense fallback={null}>
          <Bateau />
        </Suspense>
        <Bunker />
        <Camera />
      </Canvas>
      <div className="sous" />
      <Foudre />
      <div className="titre">
        <h1>Coldwar</h1>
        <p>H2V</p>
      </div>
      <Hud />
      <Etiquettes />
      <Monde onChange={setDans} />
      <Liens />
      <Aimant />
      <Defilement />
      <Fps />
      <Entree />
    </main>
  )
}