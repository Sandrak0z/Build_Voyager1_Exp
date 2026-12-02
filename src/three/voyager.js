import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

export const PUNTEN = {
  overzicht: { positie: [7, 3.5, 13], kijk: [0, 0, -1] },
  antenne: { positie: [0.5, 1.4, 6.5], kijk: [0, 0, 1] },
  camera: { positie: [3.6, 4.6, 2.2], kijk: [1.2, 2.8, -1.4] },
  boom: { positie: [-8.5, 2.5, 4], kijk: [-4.8, 0.1, -1.3] },
  energie: { positie: [7.4, -0.5, 3.8], kijk: [2.7, -1.9, -1.4] },
  record: { positie: [3.7, 0.5, 1.6], kijk: [1.05, -0.45, -1] }
}

let echteLading

function laadEchtModel() {
  if (echteLading) return echteLading
  const draco = new DRACOLoader()
  draco.setDecoderPath('/draco/')
  const loader = new GLTFLoader()
  loader.setDRACOLoader(draco)
  echteLading = loader.loadAsync('/beeld/voyager.glb')
    .finally(() => draco.dispose())
  return echteLading
}

export function maakVoyager() {
  const groep = new THREE.Group()
  const metaal = new THREE.MeshStandardMaterial({ color: 0xb9bdc4, metalness: .7, roughness: .4 })
  const goud = new THREE.MeshStandardMaterial({ color: 0xe0ac3a, metalness: .9, roughness: .3 })
  const wit = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, metalness: .1, roughness: .6, side: THREE.DoubleSide })
  const donker = new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: .5, roughness: .5 })

  const voegMeshToe = (geometrie, materiaal, positie, rotatie) => {
    const mesh = new THREE.Mesh(geometrie, materiaal)
    if (positie) mesh.position.set(...positie)
    if (rotatie) mesh.rotation.set(...rotatie)
    groep.add(mesh)
    return mesh
  }
  const cilinder = (straal, hoogte, materiaal, positie, rotatie) =>
    voegMeshToe(new THREE.CylinderGeometry(straal, straal, hoogte, 24), materiaal, positie, rotatie)
  const balk = (maat, materiaal, positie, rotatie) =>
    voegMeshToe(new THREE.BoxGeometry(...maat), materiaal, positie, rotatie)

  const schotel = voegMeshToe(
    new THREE.SphereGeometry(3, 32, 16, 0, Math.PI * 2, 0, .64),
    wit,
    [0, 0, 2.4]
  )
  schotel.scale.set(.6167, .6167, .62)
  schotel.rotation.x = Math.PI
  balk([.18, .18, 1.45], metaal, [0, 0, 1.05])
  voegMeshToe(new THREE.SphereGeometry(.22, 16, 8), metaal, [0, 0, 1.85])

  cilinder(.95, .75, wit, [0, 0, -1.1], null).geometry = new THREE.CylinderGeometry(.95, .95, .75, 10)
  balk([.65, .65, .75], metaal, [0, 0, -.55])

  balk([3.2, .12, .12], metaal, [-3.5, 0, -.1], [0, 0, Math.PI / 2])
  cilinder(.08, 6.2, metaal, [-3.1, 0, -.1], [0, 0, Math.PI / 2])
  voegMeshToe(new THREE.BoxGeometry(.45, .3, .35), goud, [-3.5, 0, -.1])
  voegMeshToe(new THREE.BoxGeometry(.45, .3, .35), goud, [-6.2, 0, -.1])

  cilinder(.16, 4.8, metaal, [2.1, -1.8, -.8], [0, 0, -.72])
  ;[-.55, -.05, .45].forEach((x, index) =>
    cilinder(.3, 1.15, donker, [2.1 + x, -1.8 - index * .7, -.8], [0, 0, -.72])
  )

  cilinder(.12, 3.8, metaal, [2.8, 1.7, -.4], [0, 0, .58])
  balk([.9, .55, .35], metaal, [3.6, 2.9, -.9])
  cilinder(.18, .55, donker, [3.35, 3.02, -.55], [Math.PI / 2, 0, 0])
  cilinder(.18, .55, donker, [3.85, 3.02, -.55], [Math.PI / 2, 0, 0])

  cilinder(.025, 5.5, metaal, [-.8, 1.7, 1.8], [0, 0, -.18])
  cilinder(.025, 5.5, metaal, [.8, 1.7, 1.8], [0, 0, .18])

  cilinder(.58, .08, goud, [1.05, -.45, -.95], [Math.PI / 2, 0, 0])

  laadEchtModel().then(gltf => {
    const echt = gltf.scene.clone()
    echt.rotation.x = Math.PI / 2
    echt.position.z = -1.4
    while (groep.children.length) groep.remove(groep.children[0])
    groep.add(echt)
    groep.userData.echt = true
  }).catch(() => {})

  groep.userData.echt = false
  return groep
}

