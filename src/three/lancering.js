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
