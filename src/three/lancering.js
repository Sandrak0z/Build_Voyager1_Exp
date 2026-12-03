import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { maakVoyager, PUNTEN } from './voyager.js'

export const RAKET_H = 13
export const RE = 14000

export function zichtHoogte(m) {
  return m < 8000 ? m * .02 : 160 + (m - 8000) * .004
}

export function smoothstep(a, b, x) {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

export function mix(a, b, t) {
  return a + (b - a) * t
}

const draco = new DRACOLoader()
draco.setDecoderPath('/draco/')
const loader = new GLTFLoader()
loader.setDRACOLoader(draco)

export function laden(path) {
  return loader.loadAsync(path)
}

const rookCanvas = document.createElement('canvas')
rookCanvas.width = 128
rookCanvas.height = 128
const rookContext = rookCanvas.getContext('2d')
for (let i = 0; i < 26; i++) {
  const x = 64 + (Math.random() - .5) * 50
  const y = 64 + (Math.random() - .5) * 50
  const radius = 22 + Math.random() * 22
  const gradient = rookContext.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, 'rgba(255,255,255,.28)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  rookContext.fillStyle = gradient
  rookContext.beginPath()
  rookContext.arc(x, y, radius, 0, Math.PI * 2)
  rookContext.fill()
}
export const rookTextuur = new THREE.CanvasTexture(rookCanvas)
rookTextuur.colorSpace = THREE.SRGBColorSpace

const vlamCanvas = document.createElement('canvas')
vlamCanvas.width = 64
vlamCanvas.height = 256
const vlamContext = vlamCanvas.getContext('2d')
const vlamPixels = vlamContext.createImageData(64, 256)
for (let y = 0; y < 256; y++) {
  const t = y / 256
  const breedte = (.46 - t * .38) * 32
  for (let x = 0; x < 64; x++) {
    const dx = (x - 32) / breedte
    const alpha = Math.exp(-(dx * dx) * 2.4) * Math.pow(1 - t, 1.1)
    const index = (y * 64 + x) * 4
    vlamPixels.data[index] = 255
    vlamPixels.data[index + 1] = 235 - t * 140
    vlamPixels.data[index + 2] = 190 - t * 170
    vlamPixels.data[index + 3] = alpha * 255
  }
}
vlamContext.putImageData(vlamPixels, 0, 0)
export const vlamTextuur = new THREE.CanvasTexture(vlamCanvas)
vlamTextuur.colorSpace = THREE.SRGBColorSpace

const grondCanvas = document.createElement('canvas')
grondCanvas.width = 1024
grondCanvas.height = 1024
const grondContext = grondCanvas.getContext('2d')
grondContext.fillStyle = '#5f6b4c'
grondContext.fillRect(0, 0, 1024, 1024)
for (let i = 0; i < 9000; i++) {
  const size = 2 + Math.random() * 14
  const tint = 70 + Math.floor(Math.random() * 55)
  grondContext.fillStyle = `rgba(${tint},${Math.min(tint + 12, 255)},${Math.max(tint - 18, 0)},${.05 + Math.random() * .12})`
  grondContext.fillRect(Math.random() * 1024, Math.random() * 1024, size, size)
}
export const grondTextuur = new THREE.CanvasTexture(grondCanvas)
grondTextuur.wrapS = THREE.RepeatWrapping
grondTextuur.wrapT = THREE.RepeatWrapping
grondTextuur.repeat.set(60, 60)
grondTextuur.anisotropy = 4
grondTextuur.colorSpace = THREE.SRGBColorSpace

export const hemelShader = {
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    horizont: { value: new THREE.Color('#6fa8ff') },
    top: { value: new THREE.Color('#07142e') }
  },
  vertexShader: 'varying vec3 vWorldPosition;void main(){vec4 worldPosition=modelMatrix*vec4(position,1.0);vWorldPosition=worldPosition.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform vec3 horizont;uniform vec3 top;varying vec3 vWorldPosition;void main(){float factor=pow(clamp(normalize(vWorldPosition).y,0.0,1.0),.55);gl_FragColor=vec4(mix(horizont,top,factor),1.0);}'
}

export const atmosfeerShader = {
  uniforms: { sterkte: { value: 1 } },
  vertexShader: 'varying vec3 vNormal;varying vec3 vViewDirection;void main(){vNormal=normalize(normalMatrix*normal);vec4 viewPosition=modelViewMatrix*vec4(position,1.0);vViewDirection=normalize(-viewPosition.xyz);gl_Position=projectionMatrix*viewPosition;}',
  fragmentShader: 'uniform float sterkte;varying vec3 vNormal;varying vec3 vViewDirection;void main(){float factor=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewDirection))),3.2);gl_FragColor=vec4(vec3(.35,.62,1.0)*factor*sterkte,1.0);}'
}

export function maakLanceerScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog('#cfe0ea', 200, 3200)
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 80000)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const omgeving = pmrem.fromScene(new RoomEnvironment(), .04)
  scene.environment = omgeving.texture
  scene.environmentIntensity = .75

  const hemelMateriaal = new THREE.ShaderMaterial({ ...hemelShader, uniforms: { ...hemelShader.uniforms, horizont: { value: new THREE.Color('#cfe0ea') }, top: { value: new THREE.Color('#4f86c6') } } })
  const hemel = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), hemelMateriaal)
  scene.add(hemel)

  const sterPosities = new Float32Array(1800 * 3)
  for (let i = 0; i < 1800; i++) {
    const richting = new THREE.Vector3().randomDirection().multiplyScalar(25000)
    sterPosities.set([richting.x, richting.y, richting.z], i * 3)
  }
  const sterrenGeometrie = new THREE.BufferGeometry()
  sterrenGeometrie.setAttribute('position', new THREE.BufferAttribute(sterPosities, 3))
  const sterren = new THREE.Points(sterrenGeometrie, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0 }))
  scene.add(sterren)

  const zon = new THREE.DirectionalLight(0xfff1dc, 3.4)
  zon.position.set(-60, 90, 70)
  scene.add(zon)
  scene.add(new THREE.HemisphereLight(0xbcd6ff, 0x6c6a5a, 1.1))

  const grond = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ map: grondTextuur, roughness: 1, transparent: true }))
  grond.rotation.x = -Math.PI / 2
  grond.position.y = -.05
  scene.add(grond)
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, .2, 64), new THREE.MeshStandardMaterial({ color: 0x8d8f8b, roughness: .95, transparent: true }))
  platform.position.y = -.02
  scene.add(platform)

  const aardeTextuur = new THREE.TextureLoader().load('/beeld/aarde.jpg')
  aardeTextuur.colorSpace = THREE.SRGBColorSpace
  aardeTextuur.anisotropy = 8
  const aarde = new THREE.Mesh(new THREE.SphereGeometry(RE, 96, 64), new THREE.MeshStandardMaterial({ map: aardeTextuur, roughness: 1, transparent: true }))
  aarde.position.y = -RE - 3
  aarde.rotation.x = THREE.MathUtils.degToRad(28.5)
  aarde.rotation.y = THREE.MathUtils.degToRad(-80.5)
  aarde.visible = false
  scene.add(aarde)

  const atmosfeer = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.035, 96, 64), new THREE.ShaderMaterial({ ...atmosfeerShader, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending }))
  atmosfeer.position.copy(aarde.position)
  scene.add(atmosfeer)

  const raket = new THREE.Group()
  laden('/beeld/raket.glb').then(gltf => {
    const model = gltf.scene
    const doos = new THREE.Box3().setFromObject(model)
    const midden = doos.getCenter(new THREE.Vector3())
    model.position.x -= midden.x
    model.position.z -= midden.z
    model.position.y -= doos.min.y
    raket.add(model)
  }).catch(() => {})
  scene.add(raket)

  const toren = new THREE.Group()
  laden('/beeld/lanceertoren.glb').then(gltf => {
    const model = gltf.scene
    const doos = new THREE.Box3().setFromObject(model)
    model.scale.multiplyScalar(RAKET_H * 1.12 / doos.getSize(new THREE.Vector3()).y)
    const geschaald = new THREE.Box3().setFromObject(model)
    const midden = geschaald.getCenter(new THREE.Vector3())
    model.position.x += -1.3 - geschaald.max.x
    model.position.z -= midden.z
    model.position.y += .05 - geschaald.min.y
    toren.add(model)
  }).catch(() => {})
  scene.add(toren)

  const sonde = maakVoyager()
  sonde.scale.setScalar(.5)
  sonde.visible = false
  scene.add(sonde)

  const vlamMateriaal = new THREE.SpriteMaterial({ map: vlamTextuur, color: 0xffc080, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  const vlammen = []
  for (let i = 0; i < 3; i++) {
    const vlam = new THREE.Sprite(vlamMateriaal.clone())
    vlam.center.set(.5, 1)
    vlam.visible = false
    vlammen.push(vlam)
    scene.add(vlam)
  }
  const vlamLicht = new THREE.PointLight(0xffa850, 0, 90, 1.6)
  scene.add(vlamLicht)

  const rook = []
  const rookMateriaal = new THREE.SpriteMaterial({ map: rookTextuur, color: 0xf0efec, transparent: true })
  for (let i = 0; i < 170; i++) {
    const puff = new THREE.Sprite(rookMateriaal.clone())
    puff.visible = false
    scene.add(puff)
    rook.push(puff)
  }
  let rookIndex = 0
  function spuug(positie, snelheid, duur = 4, groei = 6, beginSchaal = 3, doorzichtigheid = .5) {
    const puff = rook[rookIndex++ % rook.length]
    puff.position.copy(positie)
    puff.scale.setScalar(beginSchaal)
    puff.material.opacity = doorzichtigheid
    puff.material.rotation = Math.random() * Math.PI * 2
    puff.visible = true
    puff.userData = { snelheid: snelheid.clone(), duur, leeftijd: 0, groei, beginSchaal, doorzichtigheid, draai: -.3 + Math.random() * .6 }
    return puff
  }

  const wolkMateriaal = new THREE.SpriteMaterial({ map: rookTextuur, color: 0xffffff, transparent: true, opacity: .55 })
  const wolken = []
  for (let i = 0; i < 46; i++) {
    const hoek = Math.random() * Math.PI * 2
    const afstand = 120 + Math.random() * 520
    const hoogte = 1500 + Math.random() * 11000
    const wolk = new THREE.Sprite(wolkMateriaal.clone())
    wolk.position.set(Math.cos(hoek) * afstand, zichtHoogte(hoogte), Math.sin(hoek) * afstand - 60)
    wolk.scale.set(120 + Math.random() * 160, 50 + Math.random() * 50, 1)
    wolken.push(wolk)
    scene.add(wolk)
  }

  const stofPosities = new Float32Array(120 * 3)
  for (let i = 0; i < 120; i++) stofPosities.set([(Math.random() - .5) * 60, (Math.random() - .5) * 60, (Math.random() - .5) * 60], i * 3)
  const stofGeometrie = new THREE.BufferGeometry()
  stofGeometrie.setAttribute('position', new THREE.BufferAttribute(stofPosities, 3))
  const stof = new THREE.Points(stofGeometrie, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, transparent: true, opacity: 0 }))
  scene.add(stof)

  const tijd = { waarde: 0 }
  const kijkpunt = new THREE.Vector3()
  function pasAan() {
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
  }
  pasAan()

  let halfrond
  scene.traverse(onderdeel => {
    if (onderdeel.isHemisphereLight) halfrond = onderdeel
  })

  function update(s, dt) {
    tijd.waarde += dt
    const yv = s.modus === 'vlucht' ? zichtHoogte(s.m) : s.lift
    const dag = 1 - smoothstep(18000, 100000, s.m)

    const topDag = new THREE.Color('#4f86c6')
    const topNacht = new THREE.Color('#010208')
    const horizonDag = new THREE.Color('#d4e3ec')
    const horizonNacht = new THREE.Color('#02050e')
    const top = topDag.clone().lerp(topNacht, 1 - dag)
    const horizon = horizonDag.clone().lerp(horizonNacht, smoothstep(30000, 110000, s.m))
    hemel.material.uniforms.top.value.copy(top)
    hemel.material.uniforms.horizont.value.copy(horizon)
    scene.fog.color.copy(horizon)
    scene.fog.far = mix(3200, 60000, smoothstep(6000, 40000, s.m))
    scene.fog.near = mix(200, 6000, smoothstep(6000, 40000, s.m))
    sterren.material.opacity = smoothstep(32000, 95000, s.m)
    if (halfrond) halfrond.intensity = mix(1.1, .28, smoothstep(20000, 90000, s.m))

    let ry = yv
    let na = 0
    if (s.scheidT !== undefined && s.scheidT !== null) {
      na = Math.max(0, s.scheidT - .6)
      ry = yv - na * na * 1.1
      raket.rotation.z = na * .05
      raket.position.x = -na * .35
    } else {
      raket.rotation.z = 0
      raket.position.x = 0
    }
    raket.position.set(raket.position.x, ry, 0)
    raket.visible = ry >= yv - 200
    toren.visible = yv < 400

    sonde.visible = s.scheidT !== undefined && s.scheidT !== null
    if (sonde.visible) {
      const nap = Math.min(na, 6)
      const zoomK = smoothstep(.8, 6.2, s.scheidT)
      sonde.position.set(nap * .45, yv + RAKET_H + 1.2 + nap * 1.5, 0)
      sonde.rotation.set(mix(.15, 0, zoomK), mix(-.5 + nap * .08, 0, zoomK), 0)
      sonde.scale.setScalar(mix(.9, 2, zoomK))
    }

    const vl = s.scheidT !== undefined && s.scheidT !== null
      ? Math.max(0, .6 - s.scheidT * .25)
      : s.vlam
    vlammen.forEach((vlam, i) => {
      const flikkering = .88 + Math.sin(tijd.waarde * 40 + i * 2) * .1 + Math.random() * .06
      const lengte = (14 + i * 6) * vl * flikkering
      vlam.visible = vl > .02 && raket.visible
      vlam.position.set(0, ry + .2, 0)
      vlam.scale.set((6.4 - i * 1.8) * (.5 + vl * .5), lengte, 1)
      vlam.material.opacity = (.6 - i * .15) * Math.min(1, vl * 1.4)
    })
    vlamLicht.intensity = vl * 900 * (yv > 40 ? .2 : 1)
    vlamLicht.position.set(0, ry + 3, 3)

    rook.forEach(puff => {
      if (!puff.visible) return
      const data = puff.userData
      data.leeftijd += dt
      if (data.leeftijd >= data.duur) {
        puff.visible = false
        return
      }
      const t = data.leeftijd / data.duur
      puff.position.addScaledVector(data.snelheid, dt)
      data.snelheid.x *= Math.max(0, 1 - .5 * dt)
      data.snelheid.z *= Math.max(0, 1 - .5 * dt)
      puff.scale.setScalar(data.beginSchaal + data.groei * t)
      puff.material.rotation += data.draai * dt
      puff.material.opacity = data.doorzichtigheid * (1 - t) * Math.min(1, t * 8)
    })

    let snelheid = 0
    if (vl > .05 && s.m < 90000 && !(s.scheidT !== undefined && s.scheidT !== null)) snelheid = yv < 24 ? 70 * vl : 26 * vl
    if (s.modus === 'pad' && s.sinds <= 0 && s.stoom) snelheid = 7

    let spuwen = snelheid * dt
    while (spuwen > 0) {
      spuwen -= 1
      if (s.modus === 'pad' && s.sinds <= 0) {
        const zijkant = Math.random() < .5 ? -1 : 1
        spuug(new THREE.Vector3(zijkant * (1.1 + Math.random() * .3), RAKET_H * (.35 + Math.random() * .5), 1.2), new THREE.Vector3(zijkant * (.2 + Math.random() * .8), .4 + Math.random() * .8, -.2 + Math.random() * .4), 3.2, 2.2, 1.1, .5)
      } else if (yv < 24) {
        const hoek = Math.random() * Math.PI * 2
        const buiten = 9 + Math.random() * 14
        spuug(new THREE.Vector3(Math.cos(hoek) * 2, .2, Math.sin(hoek) * 2), new THREE.Vector3(Math.cos(hoek) * buiten, 1 + Math.random() * 3, Math.sin(hoek) * buiten), 7, 14, 6, .7)
      } else {
        spuug(new THREE.Vector3((Math.random() - .5) * 3, ry - 1, (Math.random() - .5) * 3), new THREE.Vector3((Math.random() - .5) * 3, -2 - Math.random() * 3, (Math.random() - .5) * 3), 5, 8, 3, .38)
      }
    }

    const v = s.v || 0
    const wolkFade = 1 - smoothstep(10000, 17000, s.m)
    wolken.forEach(wolk => {
      wolk.visible = s.m < 18000
      wolk.material.opacity = .55 * Math.min(1, Math.abs(wolk.position.y - ry) / 18) * wolkFade
    })

    const overgang = smoothstep(14000, 38000, s.m)
    grond.material.opacity = 1 - overgang
    platform.material.opacity = 1 - overgang
    grond.visible = overgang < 1
    platform.visible = overgang < 1
    aarde.visible = s.m > 9000
    atmosfeer.visible = s.m > 9000
    aarde.material.opacity = smoothstep(9000, 24000, s.m)
    atmosfeer.material.uniforms.sterkte.value = .15 + smoothstep(12000, 60000, s.m) * 1.4

    stof.material.opacity = Math.min(.5, v / 6000) * smoothstep(8000, 30000, s.m)
    const stofPositie = stof.geometry.attributes.position
    for (let i = 0; i < stofPositie.count; i++) {
      let y = stofPositie.getY(i) - v * dt * .012
      if (y < -30) y += 60
      stofPositie.setY(i, y)
    }
    stofPositie.needsUpdate = true

    const gescheiden = s.scheidT !== undefined && s.scheidT !== null
    const pos = new THREE.Vector3()
    if (s.modus === 'pad') {
      const dollie = s.dollie || 0
      const lt = Math.max(0, s.sinds)
      pos.set(mix(19, 13, dollie), mix(2.6, 4, dollie), mix(36, 27, dollie))
      kijkpunt.set(-2, 6.3 + Math.min(lt * .5, yv * .55), 0)
    } else if (gescheiden) {
      const kx = smoothstep(0, 28, yv)
      const k0 = smoothstep(0, 1, s.scheidT)
      const c = (s.sonde && s.sonde.cam) || PUNTEN.overzicht
      pos.set(mix(mix(13, 12, kx), 10, k0), mix(mix(2.4, yv + 4, kx), yv + 7, k0), mix(mix(29, 32, kx), 34, k0))
      kijkpunt.set(mix(-2, 0, k0), mix(yv + RAKET_H * .5, yv + 7, k0), 0)
      const z = smoothstep(.8, 6.2, s.scheidT)
      pos.lerp(new THREE.Vector3(...(c.pos || c.positie)).add(sonde.position), z)
      kijkpunt.lerp(new THREE.Vector3(...c.kijk).add(sonde.position), z)
    } else {
      const k = smoothstep(0, 28, yv)
      pos.set(mix(13, 12, k), mix(2.4, yv + 4, k), mix(29, 32, k))
      kijkpunt.set(-2, yv + RAKET_H * .5, 0)
      if (s.mengT !== undefined && s.mengT !== null) {
        const mt = smoothstep(0, 3, s.mengT)
        pos.set(mix(13, pos.x, mt), mix(4, pos.y, mt), mix(27, pos.z, mt))
        kijkpunt.y = mix(6.3 + Math.min((3.5 + s.mengT) * .5, yv * .55), kijkpunt.y, mt)
      }
    }

    const schud = s.modus === 'vlucht' && !gescheiden ? Math.min(1, v / 1500) * (1 - smoothstep(8000, 30000, s.m)) : (s.trilling || 0)
    pos.x += (Math.random() - .5) * .08 * schud
    pos.y += (Math.random() - .5) * .08 * schud
    camera.position.copy(pos)
    camera.lookAt(kijkpunt)

    zon.position.set(pos.x - 60, pos.y + 80, pos.z + 50)
    zon.target.position.set(pos.x, pos.y - 5, 0)
    zon.target.updateMatrixWorld()
    hemel.position.copy(pos)
    sterren.position.copy(pos)
    stof.position.copy(pos)

    renderer.render(scene, camera)
  }

  function dispose() {
    scene.traverse(onderdeel => {
      if (onderdeel.geometry) onderdeel.geometry.dispose()
      if (onderdeel.material) {
        const materialen = Array.isArray(onderdeel.material) ? onderdeel.material : [onderdeel.material]
        materialen.forEach(materiaal => {
          for (const waarde of Object.values(materiaal)) if (waarde && waarde.isTexture) waarde.dispose()
          materiaal.dispose()
        })
      }
    })
    omgeving.dispose()
    pmrem.dispose()
    renderer.dispose()
  }

  return { renderer, scene, camera, hemel, sterren, zon, grond, platform, aarde, atmosfeer, pmrem, raket, toren, sonde, vlammen, vlamLicht, rook, spuug, wolken, stof, pasAan, tijd, kijkpunt, update, dispose }
}
