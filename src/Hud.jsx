export default function Hud() {
  return (
    <div className="hud">
      <div className="stades">
        <span className="st1">I — Surface</span>
        <span className="st2">II — Immersion</span>
        <span className="st3">III — Bunker</span>
      </div>
      <div className="pager">
        {[0, 1, 2, 3, 4].map(i => (
          <i key={i} className={'pt' + i} />
        ))}
      </div>
      <div className="indice">
        <span>Défiler</span>
        <i />
      </div>
    </div>
  )
}