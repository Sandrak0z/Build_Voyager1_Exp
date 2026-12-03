import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { maakVoyager } from './voyager.js'

let belofte

export function voyagerAfbeelding() {
  if (belofte) return belofte
  belofte = new Promise(resolve => {
    const renderer = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true })
    renderer.setSize(720, 720)
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const omgeving = pmrem.fromScene(new RoomEnvironment(), .04)
    scene.environment = omgeving.texture
    scene.environmentIntensity = .8

    scene.add(new THREE.AmbientLight(0xffffff, .5))
    const licht = new THREE.DirectionalLight(0xfff2d8, 2.6)
    licht.position.set(-6, 8, 10)
    scene.add(licht)

    const sonde = maakVoyager()
    sonde.rotation.set(.35, -.75, .05)
    scene.add(sonde)

    const camera = new THREE.PerspectiveCamera(30, 1, .1, 1000)

    const wacht = (start) => {
      if (sonde.userData.echt || Date.now() - start >= 8000) {
        const doos = new THREE.Box3().setFromObject(sonde)
        const bol = doos.getBoundingSphere(new THREE.Sphere())
        const afstand = (bol.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.02
        camera.position.set(bol.center.x, bol.center.y, bol.center.z + afstand)
        camera.lookAt(bol.center)
        camera.updateProjectionMatrix()
        renderer.render(scene, camera)

        const bron = document.createElement('canvas')
        bron.width = 720
        bron.height = 720
        bron.getContext('2d').drawImage(renderer.domElement, 0, 0)
        const resultaat = document.createElement('canvas')
        resultaat.width = 256
        resultaat.height = 256
        resultaat.getContext('2d').drawImage(bron, 210, 70, 360, 360, 0, 0, 256, 256)

        omgeving.dispose()
        pmrem.dispose()
        renderer.dispose()
        resolve(resultaat.toDataURL('image/png'))
        return
      }
      setTimeout(() => wacht(start), 100)
    }

    wacht(Date.now())
  })
  return belofte
}
