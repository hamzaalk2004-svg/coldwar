import { useEffect, useState } from 'react'

const LIGNES = [
  'ARCHIVE 117 — ACCÈS RESTREINT',
  '',
  'DOSSIER ......... COLDWAR',
  'ÉMETTEUR ........ H2V / 2V',
  'ORIGINE ......... 34.0209° N, 6.8416° O',
  'FORMAT .......... EP — 5 TITRES',
  'STATUT .......... EN COURS DE DÉCLASSIFICATION',
]

export default function Dossier({ onFin }) {
  const [texte, setTexte] = useState('')
  const [fini, setFini] = useState(false)

  useEffect(() => {
    const complet = LIGNES.join('\n')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTexte(complet)
      setFini(true)
      onFin()
      return
    }
    let i = 0
    const id = setInterval(() => {
      i++
      setTexte(complet.slice(0, i))
      if (i >= complet.length) {
        clearInterval(id)
        setFini(true)
        setTimeout(onFin, 500)
      }
    }, 18)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="dossier">
      <pre>{texte}<span className="curseur">█</span></pre>
      {fini && <div className="tampon">CLASSIFIÉ</div>}
    </div>
  )
}