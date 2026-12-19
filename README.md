# Build Voyager 1 Exp

Een website met Vue en Three.js waarop je een bericht naar Voyager 1 kunt sturen. Je ziet je bericht daarna als ster in de ruimte verschijnen.

## Live

- Site: https://build-voyager1-exp.onrender.com
- API: https://build-voyager1-exp-api.onrender.com
- API-repo: https://github.com/MiguelCelen/Build_Voyager1_Exp_API

De API draait op een gratis Render-dienst. Het eerste verzoek na een rustperiode kan daardoor traag zijn.

## Technologie

- Vue 3
- Vite
- Three.js
- GSAP
- De gegevens komen van een aparte API.

## Lokaal starten

1. Installeer de afhankelijkheden:

   ```bash
   npm install
   ```

2. Start de ontwikkelserver:

   ```bash
   npm run dev
   ```

De ontwikkelserver stuurt alle verzoeken aan `/api` door naar een API op `http://localhost:3000` (zie `vite.config.js`). Draai daarom de API-repo lokaal, of laat de verwijzing in `vite.config.js` wijzen naar het live adres van de API.

## Bouwen

```bash
npm run build
```

De productieversie komt in de map `dist`.

## Online zetten

De site staat op Render als Static Site:

- Bouwopdracht: `npm install && npm run build`
- Map die gepubliceerd wordt: `dist`
- Omgevingsvariabele: `NODE_VERSION`, om de Node-versie vast te zetten.
- Rewrite-regel: alles onder `/api/*` wordt doorgestuurd naar `https://build-voyager1-exp-api.onrender.com/api/*`. Zo roept de site de API aan via hetzelfde adres, zoals de ontwikkelserver dat lokaal ook doet.

Na een wijziging wordt de site handmatig opnieuw gedeployed.

## Mappen

- `src/components`: de Vue-componenten, één per scherm of onderdeel.
- `src/three`: de Three.js-code, zoals het model van Voyager 1 en de lancering.
- `src/utils`: hulpfuncties, zoals scrollen, formatteren en de plaats van de bezoeker.

## Werkwijze

Het project is gebouwd met issues, een branch per issue en pull requests.
