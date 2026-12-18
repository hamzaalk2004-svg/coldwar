import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { MORCEAUX } from './morceaux'
import { choix, choisir, son } from './flash'
import { jouer, arreter, basculer } from './audio'
import { Generique, MONDES } from './Mondes'
import { MOBILE } from './appareil'

// Le monde 3D d'un morceau : s'ouvre quand on appuie sur un tableau
export default function Monde({ onChange }) {
  const [i, setI] = useState(-1)
  const [lecture, setLecture] = useState(true)
  const [absent, setAbsent] = useState(false)
  const courant = useRef(-1)
  courant.current = i

  useEffect(() => {
    let attente
    const maj = () => {
      const a = choix.actif
      document.body.dataset.focus = a >= 0 ? '1' : '0'
      clearTimeout(attente)
      if (a < 0) setI(-1)
      else if (courant.current >= 0) setI(a) // passage direct d'un monde à l'autre
      else attente = setTimeout(() => choix.actif === a && setI(a), 900) // le temps du zoom sur le tableau
    }
    const echap = e => e.key === 'Escape' && choisir(-1)
    addEventListener('ecran', maj)
    addEventListener('keydown', echap)
    return () => {
      clearTimeout(attente)
      removeEventListener('ecran', maj)
      removeEventListener('keydown', echap)
    }
  }, [])

  useEffect(() => {
    onChange(i >= 0)
    if (i < 0) return
    setAbsent(false)
    setLecture(true)
    if (son.intro) son.intro.pause()
    jouer(MORCEAUX[i].extrait).catch(() => setAbsent(true))
    return () => {
      arreter()
      if (son.intro) son.intro.play().catch(() => {})
    }
  }, [i])

  if (i < 0) return null
  const m = MORCEAUX[i], n = MORCEAUX.length
  const Scene = MONDES[m.id] || Generique
  return (
    <div className="monde">
      <Canvas key={m.id} camera={{ position: [0, 0, 8], fov: 60 }} dpr={MOBILE ? [1, 1.25] : [1, 1.5]}>
        <Scene />
      </Canvas>
      <div className="monde-ui">
        <span className="num">0{i + 1}</span>
        <h2>{m.nom}</h2>
        {m.note && <p>{m.note}</p>}
        {absent && <small>Extrait bientôt disponible</small>}
        <nav>
          <button onClick={() => setLecture(basculer())}>{lecture ? 'Pause' : 'Lecture'}</button>
          <button onClick={() => choisir((i + n - 1) % n)} aria-label="Précédent">←</button>
          <button onClick={() => choisir(-1)}>Retour</button>
          <button onClick={() => choisir((i + 1) % n)} aria-label="Suivant">→</button>
        </nav>
      </div>
    </div>
  )
}