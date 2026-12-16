class ApiFout extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}
function schoonFout(boodschap) {
  if (!boodschap) return ''
  let tekst = boodschap
  const index = tekst.indexOf('validation failed: ')
  if (index !== -1) tekst = tekst.substring(index + 'validation failed: '.length)
  return tekst.replace(/\w+: /g, '')
}
async function request(methode, pad, body) {
  const opties = { method: methode }
  if (body) {
    opties.headers = { 'Content-Type': 'application/json' }
    opties.body = JSON.stringify(body)
  }
  const response = await fetch('/api/v1' + pad, opties)
  let data = {}
  try {
    data = await response.json()
  } catch (e) {
    data = {}
  }
  if (!response.ok) {
    const boodschap = data.message || 'Er ging iets mis met de server'
    throw new ApiFout(schoonFout(boodschap), response.status)
  }
  return data.data
}
const api = {
  voyager: () => request('GET', '/voyager'),
  onderdelen: async () => {
    const result = await request('GET', '/onderdelen')
    return result.onderdelen
  },
  berichten: async () => {
    const result = await request('GET', '/berichten')
    return result.berichten
  },
  verstuur: (naam, tekst, plaats) => request('POST', '/berichten', plaats ? { naam, tekst, breedte: plaats.breedte, lengte: plaats.lengte } : { naam, tekst }),
  trekIn: (id) => request('DELETE', '/berichten/' + id)
}
export { ApiFout, api }
