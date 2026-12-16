<template>
  <canvas ref="canvas" class="ruimte" aria-hidden="true"></canvas>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as THREE from 'three'
import gsap from 'gsap'
import { maakVoyager } from '../three/voyager.js'
import { plaatsOpBol } from '../utils/plaats.js'

const props = defineProps({
  modus: { type: String, default: 'leeg' },
  camera: { type: Object, default: () => ({ pos: [0, 0, 14], kijk: [0, 0, 0] }) },
  voyager: { type: Object, default: () => ({ pos: [0, 0, 0], rot: [0, 0, 0], schaal: 1 }) },
  bol: { type: Object, default: () => ({ pos: [0, 0, -30], schaal: 10 }) },
  tol: { type: Number, default: .06 }
})
const emit = defineEmits(['sterHover'])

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
  window.addEventListener('mousemove', bijMuis)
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
  if (bolGroep.children[0]) bolGroep.children[0].rotation.y += .0007
  renderer.render(scene, camera)
  animId = requestAnimationFrame(tik)
}

function stuurSignaal(bijAankomst, plaats) {
  const middelpunt = bolGroep.getWorldPosition(new THREE.Vector3())
  const straal = bolGroep.scale.x
  const ray = new THREE.Raycaster()
  ray.setFromCamera(new THREE.Vector2(-0.54, -0.26), camera)
  const aarde = bolGroep.children[0]
  const lokaal = plaats ? plaatsOpBol(plaats.breedte, plaats.lengte).multiplyScalar(1.002) : null
  const beginPunt = () => {
    aarde.updateWorldMatrix(true, false)
    return aarde.localToWorld(lokaal.clone())
  }
  const start = new THREE.Vector3()
  if (lokaal) {
    start.copy(beginPunt())
  } else if (!ray.ray.intersectSphere(new THREE.Sphere(middelpunt, straal * 1.002), start)) {
    start.copy(sonde.position).sub(middelpunt).normalize().multiplyScalar(straal * 1.01).add(middelpunt)
  }
  const eind = new THREE.Vector3().copy(sonde.position).sub(start).multiplyScalar(.9).add(start)

  const maakStraal = (kleur, dekking) => new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 1, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity: dekking, blending: THREE.AdditiveBlending, depthWrite: false })
  )
  const groep = new THREE.Group()
  const lagen = [[maakStraal(0xfff4d6, 1), 0.03], [maakStraal(0xffffff, .3), 0.1], [maakStraal(0xffffff, .12), 0.22]]
  lagen.forEach(([mesh]) => groep.add(mesh))
  scene.add(groep)

  const kop = new THREE.Vector3()
  const teller = { t: 0 }
  gsap.to(teller, {
    t: 1,
    duration: 4,
    ease: 'power1.inOut',
    onUpdate: () => {
      kop.lerpVectors(start, eind, teller.t)
      const begin = lokaal ? beginPunt() : start
      lagen.forEach(([mesh, dikte]) => {
        balk(mesh, begin, kop, dikte)
        mesh.rotateX(Math.PI / 2)
      })
    },
    onComplete: () => {
      opruimObject(groep)
      if (bijAankomst) bijAankomst()
    }
  })
}

let sterren = {}
let gsapInstance = null

function maakSterSprite() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,245,200,.9)')
  grad.addColorStop(.12, 'rgba(245,197,66,.55)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  ctx.strokeStyle = 'rgba(255,255,255,.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(8, 64)
  ctx.lineTo(120, 64)
  ctx.moveTo(64, 8)
  ctx.lineTo(64, 120)
  ctx.stroke()
  return new THREE.CanvasTexture(canvas)
}

function voegSterToe(bericht, dichtbij = false) {
  if (sterren[bericht._id]) return
  const getal = parseInt(bericht._id.slice(-6), 16)
  const hoek = ((getal % 360) * Math.PI) / 180
  const afst = 2.5 + ((getal >> 3) % 40) / 10
  const x = Math.cos(hoek) * afst * 1.6
  const y = 1.2 + Math.sin(hoek) * afst * .6
  const z = -3 - (getal % 5)
  const pos = dichtbij ? [sonde.position.x + .95, sonde.position.y - .85, sonde.position.z + .3] : [sonde.position.x + x, sonde.position.y + y, sonde.position.z + z]
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: maakSterSprite(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))
  sprite.position.set(...pos)
  sprite.scale.setScalar(.01)
  scene.add(sprite)
  sterren[bericht._id] = { sprite, bericht, fase: getal % 7, doel: dichtbij ? 1.1 : 0.7 }
  import('gsap').then(({ default: gsap }) => {
    gsapInstance = gsap
    gsap.to(sprite.scale, { x: sterren[bericht._id].doel, y: sterren[bericht._id].doel, z: sterren[bericht._id].doel, duration: 1.6, ease: 'elastic.out(1,.5)' })
  })
}

function verwijderSter(id) {
  if (actieveSter === id) {
    actieveSter = null
    emit('sterHover', null)
  }
  if (sterren[id]) {
    opruimObject(sterren[id].sprite)
    delete sterren[id]
  }
}

function sterScherm(id) {
  if (!sterren[id]) return
  const pos3D = sterren[id].sprite.position.clone()
  pos3D.project(camera)
  const x = (pos3D.x * canvas.value.clientWidth) / 2 + canvas.value.clientWidth / 2
  const y = -(pos3D.y * canvas.value.clientHeight) / 2 + canvas.value.clientHeight / 2
  return { x, y }
}

let actieveSter = null

function bijMuis(e) {
  let dichtst = null
  let kleinste = 28
  for (const id in sterren) {
    const diepte = sterren[id].sprite.position.clone().applyMatrix4(camera.matrixWorldInverse).z
    const plek = diepte < 0 && sterScherm(id)
    if (!plek) continue
    const afstand = Math.hypot(plek.x - e.clientX, plek.y - e.clientY)
    if (afstand < kleinste) {
      kleinste = afstand
      dichtst = id
    }
  }
  if (dichtst) {
    actieveSter = dichtst
    emit('sterHover', { bericht: sterren[dichtst].bericht, x: e.clientX, y: e.clientY })
  } else if (actieveSter) {
    actieveSter = null
    emit('sterHover', null)
  }
}

function getSonde() { return sonde }
function getBol() { return bolGroep }
function getCamera() { return camera }

defineExpose({ sterScherm, stuurSignaal, voegSterToe, verwijderSter, getSonde, getBol, getCamera })

const updateGlad = () => {
  for (const id in sterren) {
    sterren[id].sprite.material.opacity = .5 + Math.sin(tijd / 600 + sterren[id].fase) * .2
  }
}

const origTik = tik
tik = function(deltaT) {
  origTik(deltaT)
  updateGlad()
}

onBeforeUnmount(() => {
  if (resize) window.removeEventListener('resize', resize)
  window.removeEventListener('mousemove', bijMuis)
  if (animId) cancelAnimationFrame(animId)
  if (gsapInstance) gsapInstance.killTweensOf('*')
  opruimObject(scene)
  renderer?.dispose()
})
</script>

<style scoped>
.ruimte { position: fixed; inset: 0; z-index: 0; width: 100%; height: 100%; display: block; }
</style>
