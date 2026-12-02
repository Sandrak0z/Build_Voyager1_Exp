let audioContext = null
let masterGain = null
let rumbleGain = null

function startAudio() {
  if (!window.AudioContext) return false

  audioContext = new AudioContext()
  masterGain = audioContext.createGain()
  masterGain.connect(audioContext.destination)
  masterGain.gain.setValueAtTime(0, audioContext.currentTime)
  masterGain.gain.linearRampToValueAtTime(0.9, audioContext.currentTime + 2)

  const osc1 = audioContext.createOscillator()
  osc1.frequency.value = 55
  osc1.connect(masterGain)
  const gain1 = audioContext.createGain()
  gain1.gain.value = 0.12
  osc1.connect(gain1)
  gain1.connect(masterGain)
  osc1.start()

  const osc2 = audioContext.createOscillator()
  osc2.frequency.value = 82.4
  osc2.connect(masterGain)
  const gain2 = audioContext.createGain()
  gain2.gain.value = 0.07
  osc2.connect(gain2)
  gain2.connect(masterGain)
  osc2.start()

  const osc3 = audioContext.createOscillator()
  osc3.frequency.value = 110.3
  osc3.connect(masterGain)
  const gain3 = audioContext.createGain()
  gain3.gain.value = 0.04
  osc3.connect(gain3)
  gain3.connect(masterGain)
  osc3.start()

  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate)
  const data = buffer.getChannelData(0)
  let lastSample = 0
  for (let i = 0; i < data.length; i++) {
    lastSample = (lastSample + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = lastSample * 3.5
  }

  const source = audioContext.createBufferSource()
  source.buffer = buffer
  source.loop = true

  const filter = audioContext.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 220

  rumbleGain = audioContext.createGain()
  rumbleGain.gain.value = 0

  source.connect(filter)
  filter.connect(rumbleGain)
  rumbleGain.connect(masterGain)
  source.start()

  return true
}

function zetRumble(niveau) {
  if (!rumbleGain) return
  rumbleGain.gain.setTargetAtTime(Math.min(1, niveau) * 1.6, audioContext.currentTime, 0.1)
}

function zetStil(stil) {
  if (!masterGain) return
  masterGain.gain.setTargetAtTime(stil ? 0 : 0.9, audioContext.currentTime, 0.2)
}

export { startAudio, zetRumble, zetStil }
