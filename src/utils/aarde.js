function hash(x, y) {
  const waarde = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return waarde - Math.floor(waarde)
}

function smoothstep(t) {
  return t * t * (3 - 2 * t)
}

function ruis(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = smoothstep(x - ix)
  const fy = smoothstep(y - iy)
  const a = hash(ix, iy)
  const b = hash(ix + 1, iy)
  const c = hash(ix, iy + 1)
  const d = hash(ix + 1, iy + 1)
  const ab = a + (b - a) * fx
  const cd = c + (d - c) * fx
  return ab + (cd - ab) * fy
}

function fbm(x, y) {
  let waarde = 0
  let amplitude = .5
  let frequentie = 1
  for (let octaaf = 0; octaaf < 5; octaaf++) {
    waarde += ruis(x * frequentie, y * frequentie) * amplitude
    amplitude *= .5
    frequentie *= 2
  }
  return waarde
}

export function tekenAarde(canvas) {
  canvas.width = 700
  canvas.height = 700
  const context = canvas.getContext('2d')
  const pixels = context.createImageData(700, 700)
  for (let y = 0; y < 700; y++) {
    for (let x = 0; x < 700; x++) {
      const index = (y * 700 + x) * 4
      const land = fbm(x * .012 + 3, y * .012 + 7)
      const wolk = fbm(x * .009 + 40, y * .016 + 11)
      let r = 22
      let g = 70 + land * 60
      let b = 140 + land * 70
      if (land > .56) {
        r = 70 + (land - .56) * 260
        g = 105 + (land - .56) * 160
        b = 70
      }
      const gewicht = Math.max(0, Math.min(1, (wolk - .48) * 4.5))
      pixels.data[index] = r + (245 - r) * gewicht
      pixels.data[index + 1] = g + (248 - g) * gewicht
      pixels.data[index + 2] = b + (255 - b) * gewicht
      pixels.data[index + 3] = 255
    }
  }
  context.putImageData(pixels, 0, 0)
}

export function tekenPlaneet(canvas, soort) {
  canvas.width = 1024
  canvas.height = 512
  const context = canvas.getContext('2d')
  const jupiter = ['#e8d9c0', '#c98a4f', '#f1e6d3', '#a8683a', '#ead7b8', '#b87a46', '#f3ead9', '#8f5a35']
  const saturnus = ['#e8d29a', '#d4b472', '#f0e0b0', '#c9a45e', '#ead6a2', '#d9bb7c', '#f2e4bc', '#c4a062']
  const palet = soort === 'saturnus' ? saturnus : jupiter
  for (let y = 0; y < 512; y++) {
    const t = y / 512
    const n = fbm(t * 9, 3.1) * 8
    context.fillStyle = palet[((n + t * 10) % 8 + 8) % 8 | 0]
    context.fillRect(0, y, 1024, 1)
  }
  for (let i = 0; i < 400; i++) {
    context.globalAlpha = Math.random() < .06 ? 1 : .35
    context.fillStyle = '#ffffff'
    context.fillRect(Math.random() * 1024, Math.random() * 512, 80 + Math.random() * 200, 2 + Math.random() * 6)
  }
  context.globalAlpha = 1
  if (soort !== 'saturnus') {
    context.beginPath()
    context.ellipse(700, 330, 60, 34, 0, 0, Math.PI * 2)
    context.fillStyle = 'rgba(170,70,40,.85)' 
    context.fill()
    context.lineWidth = 5
    context.strokeStyle = 'rgba(240,210,180,.5)' 
    context.stroke()
  }
}
