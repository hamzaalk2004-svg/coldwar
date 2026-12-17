import { Component, Suspense, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'

// Si un fichier est absent, l'objet est simplement ignoré (le site ne plante pas)
class Secours extends Component {
  state = { erreur: false }
  static getDerivedStateFromError() {
    return { erreur: true }
  }
  render() {
    return this.state.erreur ? null : this.props.children
  }
}

function Modele({ fichier, taille, pos, rot, onMesure }) {
  const { scene } = useGLTF(fichier)
  const copie = useMemo(() => scene.clone(true), [scene])
  const { echelle, decalage, hauteur } = useMemo(() => {
    const b = new Box3().setFromObject(copie)
    const s = b.getSize(new Vector3()), c = b.getCenter(new Vector3())
    const echelle = taille / Math.max(s.x, s.y, s.z)
    return {
      echelle,
      decalage: [-c.x, -b.min.y, -c.z],
      hauteur: s.y * echelle,
    }
  }, [copie, taille])
  useEffect(() => {
    if (onMesure) onMesure(hauteur)
  }, [hauteur])
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={echelle}>
      <primitive object={copie} position={decalage} />
    </group>
  )
}

// taille = plus grande dimension ; pos = où il est posé ; rot = rotation ; onMesure = reçoit la hauteur finale
export default function Objet(props) {
  return (
    <Secours>
      <Suspense fallback={null}>
        <Modele {...props} />
      </Suspense>
    </Secours>
  )
}