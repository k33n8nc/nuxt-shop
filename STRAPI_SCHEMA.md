# Strapi Content Types Schema

Deze front-end ondersteunt zowel **Strapi v5** (platte JSON met `documentId`) als **Strapi v4** (`{ id, attributes }`) via `app/composables/useStrapi.ts`.

Maak in Strapi Admin onder **Content-Type Builder** de volgende 4 Collection Types aan:

---

## 1. Brand (`api::brand.brand` → endpoint `/api/brands`)

| Veldnaam | Type | Verplicht | Toelichting |
| --- | --- | --- | --- |
| `name` | Text (Short) | Ja | Merknaam, bijv. `Nike` |
| `slug` | UID (attached to `name`) | Ja | URL-slug, bijv. `nike` |
| `country` | Text (Short) | Nee | Land van herkomst |
| `description` | Text (Long) | Nee | Korte omschrijving voor de merkpagina |
| `featured` | Boolean | Nee | Toon in het mega menu onder "Populaire merken" |

---

## 2. Category (`api::category.category` → endpoint `/api/categories`)

| Veldnaam | Type | Verplicht | Toelichting |
| --- | --- | --- | --- |
| `name` | Text (Short) | Ja | Categorienaam, bijv. `Sneakers` |
| `slug` | UID (attached to `name`) | Ja | URL-slug, bijv. `sneakers` |
| `description` | Text (Long) | Nee | Korte omschrijving |
| `featured` | Boolean | Nee | Uitgelicht op home / mega menu |

---

## 3. Shoe (`api::shoe.shoe` → endpoint `/api/shoes`)

| Veldnaam | Type | Verplicht | Toelichting |
| --- | --- | --- | --- |
| `sku` | Text (Short, Unique) | Ja | **Uniek artikel-ID**, bijv. `SP-NKE-001` |
| `name` | Text (Short) | Ja | Modelnaam, bijv. `Air Max Essential` |
| `slug` | UID (attached to `sku`) | Ja | URL-slug (automatisch gekopieerd vanuit `sku`) |
| `brand` | Relation (Many-to-One → Brand) | Ja | Koppeling met merk |
| `category` | Relation (Many-to-One → Category) | Ja | Koppeling met categorie |
| `gender` | Enumeration | Ja | Waarden: `heren`, `dames`, `unisex`, `kinderen` |
| `price` | Decimal | Ja | Prijs in euro's, bijv. `139.95` |
| `originalPrice` | Decimal | Nee | Optionele van-prijs (voor actiebadge) |
| `color` | Text (Short) | Nee | Kleuromschrijving |
| `material` | Text (Short) | Nee | Materiaal |
| `sizes` | JSON of Text | Ja | Array zoals `[38, 39, 40, 41, 42]` of kommagescheiden `"38, 39, 40"` |
| `shortDescription` | Text (Long) | Nee | Korte samenvatting |
| `description` | Text (Long) | Nee | Volledige productomschrijving |
| `images` | Media (Multiple) | Nee | Productfoto's (valt terug op placeholder indien leeg) |
| `featured` | Boolean | Nee | Toon op homepagina |
| `isNew` | Boolean | Nee | Toon "Nieuw"-badge |
| `inStock` | Boolean | Nee | Standaard `true` |

---

## 4. Order (`api::order.order` → endpoint `/api/orders`)

Wanneer een bezoeker het bestelformulier op `/afrekenen` invult, stuurt de front-end een `POST /api/orders` request met onderstaande velden:

| Veldnaam | Type | Verplicht | Toelichting |
| --- | --- | --- | --- |
| `orderNumber` | Text (Short, Unique) | Ja | Automatisch gegenereerd ordernummer, bijv. `ORD-20261210-4821` |
| `customerName` | Text (Short) | Ja | Volledige naam |
| `customerEmail` | Email | Ja | E-mailadres |
| `customerPhone` | Text (Short) | Nee | Optioneel telefoonnummer |
| `addressLine1` | Text (Short) | Ja | Straat en huisnummer |
| `addressLine2` | Text (Short) | Nee | Toevoeging / appartement |
| `postalCode` | Text (Short) | Ja | Postcode |
| `city` | Text (Short) | Ja | Woonplaats |
| `country` | Text (Short) | Ja | Land |
| `notes` | Text (Long) | Nee | Optionele opmerking van de klant |
| `items` | JSON | Ja | Lijst van bestelde items incl. `sku`, `name`, `brand`, `size`, `quantity`, `unitPrice` |
| `totalAmount` | Decimal | Ja | Totaalwaarde van de bestelling |
| `orderStatus` | Enumeration | Nee | Bijv. `nieuw`, `in_behandeling`, `afgerond`, `geannuleerd` |

---

## Rechten in Strapi (Settings → Users & Permissions → Roles → Public of API Token)

- **Brand**: `find`, `findOne`
- **Category**: `find`, `findOne`
- **Shoe**: `find`, `findOne`
- **Order**: `create` (zodat het checkout-formulier bestellingen mag opslaan)
