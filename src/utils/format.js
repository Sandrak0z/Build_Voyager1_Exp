const LICHTSNELHEID = 299792.458
function fmtKm(n) {
  return Math.round(n).toLocaleString('nl-BE')
}
function fmtDuur(s) {
  const seconden = Math.max(0, Math.round(s))
  const uren = Math.floor(seconden / 3600)
  const minuten = Math.floor((seconden % 3600) / 60)
  const restSeconden = seconden % 60
  const minText = String(minuten).padStart(2, '0')
  const secText = String(restSeconden).padStart(2, '0')
  return `${uren} u ${minText} min ${secText} s`
}
function fmtKlok(s) {
  const seconden = Math.max(0, Math.round(s))
  const uren = Math.floor(seconden / 3600)
  const minuten = Math.floor((seconden % 3600) / 60)
  const restSeconden = seconden % 60
  const uurText = String(uren).padStart(2, '0')
  const minText = String(minuten).padStart(2, '0')
  const secText = String(restSeconden).padStart(2, '0')
  return `${uurText}:${minText}:${secText}`
}
function fmtDatum(t) {
  return new Date(t).toLocaleString('nl-BE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}
export { LICHTSNELHEID, fmtKm, fmtDuur, fmtKlok, fmtDatum }
