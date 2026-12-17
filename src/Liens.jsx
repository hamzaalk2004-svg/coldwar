import { useEffect, useState } from 'react'
import { LIENS } from './liens'

const RUBRIQUES = [
  ['ecouter', 'Écouter'],
  ['suivre', 'Suivre'],
  ['contact', 'Contact'],
]

export default function Liens() {
  const [r, setR] = useState(null)

  useEffect(() => {
    const echap = e => e.key === 'Escape' && setR(null)
    addEventListener('keydown', echap)
    return () => removeEventListener('keydown', echap)
  }, [])

  return (
    <div className="liens">
      {r && (
        <div className="liste">
          {LIENS[r].map(l =>
            l.url ? (
              <a key={l.nom} href={l.url} target="_blank" rel="noreferrer">
                {l.nom} <span>↗</span>
              </a>
            ) : (
              <span key={l.nom} className="bientot">
                {l.nom}
                <em>Bientôt</em>
              </span>
            ),
          )}
          <button className="ferme" onClick={() => setR(null)}>Fermer</button>
        </div>
      )}
      <nav>
        {RUBRIQUES.map(([id, nom]) => (
          <button key={id} className={r === id ? 'actif' : ''} onClick={() => setR(r === id ? null : id)}>
            {nom}
          </button>
        ))}
      </nav>
      {LIENS.credits && <p className="credits">{LIENS.credits}</p>}
    </div>
  )
}