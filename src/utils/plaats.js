import * as THREE from 'three'

function rond(getal) {
  return Math.round(getal * 10) / 10
}

export function vraagPlaats() {
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve(null)
    try {
      navigator.geolocation.getCurrentPosition(
        positie => resolve({ breedte: rond(positie.coords.latitude), lengte: rond(positie.coords.longitude) }),
        () => resolve(null),
        { timeout: 8000, maximumAge: 600000 }
      )
    } catch (e) {
      resolve(null)
    }
  })
}

export function plaatsOpBol(breedte, lengte) {
  const hoogte = THREE.MathUtils.degToRad(90 - breedte)
  const hoek = THREE.MathUtils.degToRad(lengte + 180)
  return new THREE.Vector3(-Math.cos(hoek) * Math.sin(hoogte), Math.cos(hoogte), Math.sin(hoek) * Math.sin(hoogte))
}
