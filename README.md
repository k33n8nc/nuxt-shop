# SchoenPlein — Nuxt Schoenenwebshop (Strapi-ready)

Eenvoudige, schaalbare Nuxt 4 front-end voor een schoenenwebshop met veel merken, desktop mega menu, mobiele drawer, archief- en detailpagina's, uniek artikel-ID per schoen en een bestelformulier zonder betaalkoppeling.

## Snel starten

```bash
npm install
npm run dev
```

De applicatie draait standaard op `http://localhost:3000` met ingebouwde demo-data (16 merken, 7 categorieën en 24 schoenen met lokale SVG placeholder-afbeeldingen).

## Belangrijkste pagina's

- `/` — Homepagina met zoekbalk, categorieën, uitgelichte schoenen en merkenoverzicht
- `/schoenen` — Archiefpagina met filters (doelgroep, categorie, merk met zoekbalk, EU-maat, prijs), sorteren en paginatie
- `/schoenen/[slug]` — Productpagina met afbeeldingengalerij, uniek artikel-ID (`SP-...`) met kopieerknop, maatselectie en specificaties
- `/merken` — A–Z merkenoverzicht met live zoekfilter (voorbereid op tientallen/honderden merken)
- `/merken/[slug]` — Merk-archiefpagina
- `/categorie/[slug]` — Categorie-archiefpagina
- `/winkelwagen` — Overzicht van gekozen schoenen + maten (ook bereikbaar via de slide-over winkelwagen)
- `/afrekenen` — Bestelformulier zonder betaling (naam, e-mail, bezorgadres)
- `/bevestiging` — Orderbevestiging met ordernummer en alle aangevraagde artikel-ID's

## Koppelen met Strapi

Alle data loopt via twee centrale composables:
- `app/composables/useStrapi.ts` — API-client, normalizer (geschikt voor Strapi v4 én v5) en order-submit (`POST /api/orders`)
- `app/composables/useCatalog.ts` — uniforme data-laag voor alle pagina's

Om over te schakelen van demo-data naar een live Strapi-omgeving:

1. Kopieer `.env.example` naar `.env`
2. Vul je Strapi URL en (optioneel) Read/Write API token in:
   ```env
   NUXT_PUBLIC_STRAPI_URL=http://localhost:1337
   NUXT_PUBLIC_STRAPI_TOKEN=jouw-strapi-api-token
   NUXT_PUBLIC_USE_MOCK_DATA=false
   ```
3. Maak de vier Content Types aan zoals beschreven in [`STRAPI_SCHEMA.md`](./STRAPI_SCHEMA.md).

## Handige commando's

- `npm run dev` — ontwikkelserver starten
- `npm run build` — productiebuild maken
- `npm run typecheck` — TypeScript controle
