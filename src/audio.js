// Moteur audio : joue un extrait et mesure les graves, médiums et aigus pour animer les mondes
let ctx, an, data, el, src

function prepare() {
  if (ctx) return
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  an = ctx.createAnalyser()
  an.fftSize = 512
  an.smoothingTimeConstant = 0.8
  data = new Uint8Array(an.frequencyBinCount)
  an.connect(ctx.destination)
}

export function jouer(url) {
  prepare()
  arreter()
  ctx.resume()
  el = new Audio(url)
  el.loop = true
  src = ctx.createMediaElementSource(el)
  src.connect(an)
  return el.play()
}

export function arreter() {
  if (el) {
    el.pause()
    try {
      src.disconnect()
    } catch (e) {
      /* déjà déconnecté */
    }
    el = null
  }
}

// met en pause / relance ; renvoie true si ça joue
export function basculer() {
  if (!el) return false
  if (el.paused) {
    ctx.resume()
    el.play()
    return true
  }
  el.pause()
  return false
}

// niveaux entre 0 et 1 ; si aucun son ne joue, un battement simulé garde le monde vivant
export function niveaux() {
  if (el && !el.paused && an) {
    an.getByteFrequencyData(data)
    const moy = (a, b) => {
      let s = 0
      for (let i = a; i < b; i++) s += data[i]
      return s / ((b - a) * 255)
    }
    return { bass: moy(0, 4), mid: moy(4, 30), high: moy(30, 120) }
  }
  const t = performance.now() / 1000
  return { bass: Math.pow(Math.max(0, Math.sin(t * 4.2)), 6) * 0.7, mid: 0.25 + 0.1 * Math.sin(t * 1.3), high: 0.15 }
}