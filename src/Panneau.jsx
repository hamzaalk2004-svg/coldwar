import { useEffect, useRef, useState } from 'react'
import { MORCEAUX } from './morceaux'
import { choix, choisir, son } from './flash'

export default function Panneau() {
  const [i, setI] = useState(-1)
  const [lecture, setLecture] = useState(false)
  const [absent, setAbsent] = useState(false)
  const audio = useRef(null)

  function arreter() {
    if (audio.current) audio.current.pause()
    audio.current = null
    setLecture(false)
    if (son.intro) son.intro.play().catch(() => {})
  }

  useEffect(() => {
    const maj = () => setI(choix.actif)
    const echap = e => e.key === 'Escape' && choisir(-1)
    addEventListener('ecran', maj)
    addEventListener('keydown', echap)
    return () => {
      removeEventListener('ecran', maj)
      removeEventListener('keydown', echap)
    }
  }, [])

  useEffect(() => {
    setAbsent(false)
    if (audio.current) arreter()
    document.body.dataset.focus = i >= 0 ? '1' : '0'
  }, [i])

  function jouer() {
    if (lecture) return arreter()
    const a = new Audio(MORCEAUX[i].extrait)
    a.onerror = () => {
      setAbsent(true)
      arreter()
    }
    a.onended = arreter
    if (son.intro) son.intro.pause()
    audio.current = a
    a.play().then(() => setLecture(true)).catch(() => {
      setAbsent(true)
      arreter()
    })
  }

  if (i < 0) return null
  const m = MORCEAUX[i], n = MORCEAUX.length
  return (
    <div className="panneau">
      <span className="num">0{i + 1}</span>
      <h2>{m.nom}</h2>
      {m.note && <p>{m.note}</p>}
      <button className="ecoute" onClick={jouer}>{lecture ? 'Pause' : 'Écouter l’extrait'}</button>
      {absent && <small>Extrait bientôt disponible</small>}
      <nav>
        <button onClick={() => choisir((i + n - 1) % n)} aria-label="Précédent">←</button>
        <button onClick={() => choisir(-1)}>Retour</button>
        <button onClick={() => choisir((i + 1) % n)} aria-label="Suivant">→</button>
      </nav>
    </div>
  )
}
