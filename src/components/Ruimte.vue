<template>
  <canvas ref="canvas" class="ruimte"></canvas>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as THREE from 'three'
import { maakVoyager } from '../three/voyager.js'

const props = defineProps({
  modus: { type: String, default: 'leeg' },
  camera: { type: Object, default: () => ({ pos: [0, 0, 14], kijk: [0, 0, 0] }) },
  voyager: { type: Object, default: () => ({ pos: [0, 0, 0], rot: [0, 0, 0], schaal: 1 }) },
  bol: { type: Object, default: () => ({ pos: [0, 0, -30], schaal: 10 }) },
  tol: { type: Number, default: .06 }
})

const canvas = ref(null)
let renderer
let scene
let camera
let sonde
let bolGroep
let resize
let actieveModus

function opruimObject(object) {
  if (!object) return
  object.traverse(onderdeel => {
    if (onderdeel.geometry) onderdeel.geometry.dispose()
    if (onderdeel.material) {
      const materialen = Array.isArray(onderdeel.material) ? onderdeel.material : [onderdeel.material]
      materialen.forEach(materiaal => {
        for (const waarde of Object.values(materiaal)) if (waarde?.isTexture) waarde.dispose()
        materiaal.dispose()
      })
    }
  })
  object.removeFromParent()
}

function maakBol() {
  opruimObject(bolGroep)
  bolGroep = new THREE.Group()
  bolGroep.position.set(...props.bol.pos)
  bolGroep.scale.setScalar(props.bol.schaal)
  scene.add(bolGroep)
  if (props.modus === 'leeg') return

  const begin = new THREE.CanvasTexture(document.createElement('canvas'))
  const materiaal = new THREE.MeshStandardMaterial({ map: begin, roughness: .9, metalness: 0 })
  const bol = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), materiaal)
  const yDraai = typeof props.bol.rot === 'number' ? props.bol.rot : props.bol.rot?.[1]
  if (yDraai) bol.rotation.y = yDraai
  bolGroep.add(bol)

  const echteBestand = props.modus === 'aarde' ? '/beeld/aarde.jpg' : props.modus === 'jupiter' ? '/beeld/jupiter.jpg' : '/beeld/saturnus.jpg'
  new THREE.TextureLoader().load(echteBestand, texture => {
    if (props.modus !== actieveModus) return
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    materiaal.map = texture
    materiaal.needsUpdate = true
  })

  if (props.modus === 'aarde') {
    const dampkring = new THREE.Mesh(
      new THREE.SphereGeometry(1.04, 96, 64),
      new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: .18, side: THREE.BackSide })
    )
    bolGroep.add(dampkring)
  }

  if (props.modus === 'saturnus') {
    const geometrie = new THREE.RingGeometry(1.25, 2.3, 160)
    const posities = geometrie.attributes.position
    for (let i = 0; i < posities.count; i++) {
      const x = posities.getX(i)
      const y = posities.getY(i)
      const u = (Math.sqrt(x * x + y * y) - 1.25) / 1.05
      geometrie.attributes.uv.setXY(i, u, 1)
    }
    const loader = new THREE.TextureLoader()
    const kleur = loader.load('/beeld/saturnus-ring.jpg')
    const alfa = loader.load('/beeld/saturnus-ring-alfa.gif')
    const ringMateriaal = new THREE.MeshBasicMaterial({ map: kleur, alphaMap: alfa, side: THREE.DoubleSide, transparent: true, opacity: .95 })
    const ring = new THREE.Mesh(geometrie, ringMateriaal)
    ring.rotation.x = Math.PI / 2 - .45
    bolGroep.add(ring)
  }
}

function pasAan() {
  if (!canvas.value || !renderer) return
  const breedte = canvas.value.clientWidth
  const hoogte = canvas.value.clientHeight
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(breedte, hoogte, false)
  camera.aspect = breedte / hoogte
  camera.updateProjectionMatrix()
}

onMounted(() => {
  renderer = new THREE.WebGLRenderer({ canvas: canvas.value, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000)
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(42, 1, .1, 1000)
  camera.position.set(...props.camera.pos)
  camera.lookAt(...props.camera.kijk)

  scene.add(new THREE.AmbientLight(0xffffff, .55))
  const licht1 = new THREE.DirectionalLight(0xfff2d8, 2.4)
  licht1.position.set(8, 6, 10)
  scene.add(licht1)
  const licht2 = new THREE.DirectionalLight(0x6fa8ff, .7)
  licht2.position.set(-8, -2, -6)
  scene.add(licht2)

  const sterPosities = new Float32Array(2200 * 3)
  for (let i = 0; i < 2200; i++) {
    const direction = new THREE.Vector3().randomDirection()
    direction.multiplyScalar(300)
    sterPosities.set([direction.x, direction.y, direction.z], i * 3)
  }
  const sterrenGeometrie = new THREE.BufferGeometry()
  sterrenGeometrie.setAttribute('position', new THREE.BufferAttribute(sterPosities, 3))
  const sterren = new THREE.Points(sterrenGeometrie, new THREE.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false, transparent: true, opacity: .85 }))
  scene.add(sterren)

  sonde = maakVoyager()
  sonde.position.set(...props.voyager.pos)
  sonde.rotation.set(...props.voyager.rot)
  sonde.scale.setScalar(props.voyager.schaal)
  scene.add(sonde)

  actieveModus = props.modus
  maakBol()
  pasAan()
  resize = () => pasAan()
  window.addEventListener('resize', resize)
  animId = requestAnimationFrame(tik)
})

watch(() => props.modus, modus => {
  actieveModus = modus
  if (scene) maakBol()
})

let cameraPos = { x: props.camera.pos[0], y: props.camera.pos[1], z: props.camera.pos[2] }
let kijkPos = { x: props.camera.kijk[0], y: props.camera.kijk[1], z: props.camera.kijk[2] }
let sondePos = { x: props.voyager.pos[0], y: props.voyager.pos[1], z: props.voyager.pos[2] }
let sondeRot = { x: props.voyager.rot[0], y: props.voyager.rot[1], z: props.voyager.rot[2] }
let sondeSc = props.voyager.schaal
let bolPos = { x: props.bol.pos[0], y: props.bol.pos[1], z: props.bol.pos[2] }
let bolSc = props.bol.schaal
let tijd = 0
let animId

function balk(mesh, van, naarPunt, dikte) {
  const lengte = van.distanceTo(naarPunt)
  mesh.scale.set(dikte, Math.max(lengte, .001), dikte)
  mesh.position.copy(van).add(naarPunt).multiplyScalar(.5)
  mesh.lookAt(naarPunt)
}

function tik(deltaT) {
  tijd += deltaT
  cameraPos.x += (props.camera.pos[0] - cameraPos.x) * props.tol
  cameraPos.y += (props.camera.pos[1] - cameraPos.y) * props.tol
  cameraPos.z += (props.camera.pos[2] - cameraPos.z) * props.tol
  camera.position.set(cameraPos.x, cameraPos.y, cameraPos.z)
  kijkPos.x += (props.camera.kijk[0] - kijkPos.x) * props.tol
  kijkPos.y += (props.camera.kijk[1] - kijkPos.y) * props.tol
  kijkPos.z += (props.camera.kijk[2] - kijkPos.z) * props.tol
  camera.lookAt(kijkPos.x, kijkPos.y, kijkPos.z)
  sondePos.x += (props.voyager.pos[0] - sondePos.x) * props.tol
  sondePos.y += (props.voyager.pos[1] - sondePos.y) * props.tol + Math.sin(tijd / 1600) * .002
  sondePos.z += (props.voyager.pos[2] - sondePos.z) * props.tol
  sonde.position.set(sondePos.x, sondePos.y, sondePos.z)
  sondeRot.x += (props.voyager.rot[0] - sondeRot.x) * props.tol
  sondeRot.y += (props.voyager.rot[1] - sondeRot.y) * props.tol
  sondeRot.z += (props.voyager.rot[2] - sondeRot.z) * props.tol
  sonde.rotation.set(sondeRot.x, sondeRot.y, sondeRot.z)
  sondeSc += (props.voyager.schaal - sondeSc) * props.tol
  sonde.scale.setScalar(sondeSc)
  bolPos.x += (props.bol.pos[0] - bolPos.x) * props.tol
  bolPos.y += (props.bol.pos[1] - bolPos.y) * props.tol
  bolPos.z += (props.bol.pos[2] - bolPos.z) * props.tol
  bolGroep.position.set(bolPos.x, bolPos.y, bolPos.z)
  bolSc += (props.bol.schaal - bolSc) * props.tol
  bolGroep.scale.setScalar(bolSc)
  bolGroep.children[0].rotation.y += .0007
  renderer.render(scene, camera)
  animId = requestAnimationFrame(tik)
}

function stuurSignaal(bijAankomst) {
  const ray = new THREE.Raycaster()
  ray.setFromCamera(new THREE.Vector2(-0.54, -0.26), camera)
  const intrsct = ray.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(), 1.002))
  const start = intrsct ? ray.ray.at(intrsct, new THREE.Vector3()) : ray.ray.getPoint(1.01)
  const eind = new THREE.Vector3().copy(sonde.position).sub(start).multiplyScalar(.9).add(start)
  const kern = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, blending: THREE.AdditiveBlending }))
  const gloed = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, blending: THREE.AdditiveBlending }))
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .12, blending: THREE.AdditiveBlending }))
  scene.add(kern, gloed, halo)
  kern.position.copy(start)
  gloed.position.copy(start)
  halo.position.copy(start)
  import('gsap').then(({ default: gsap }) => {
    gsap.to(kern, { x: eind.x, y: eind.y, z: eind.z, duration: 4, ease: 'power1.inOut' })
    gsap.to(gloed, { x: eind.x, y: eind.y, z: eind.z, duration: 4, ease: 'power1.inOut' })
    gsap.to(halo, { x: eind.x, y: eind.y, z: eind.z, duration: 4, ease: 'power1.inOut', onComplete: () => { bijAankomst(); opruimObject(kern); opruimObject(gloed); opruimObject(halo) } })
  })
}

onBeforeUnmount(() => {
  if (resize) window.removeEventListener('resize', resize)
  if (animId) cancelAnimationFrame(animId)
  opruimObject(scene)
  renderer?.dispose()
})
</script>

<style scoped>
.ruimte { position: fixed; inset: 0; z-index: 0; width: 100%; height: 100%; }
</style>
