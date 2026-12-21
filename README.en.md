# BRT · Indoor parking navigation and car finder

[简体中文](README.md) · English　/　Main repository · [Indoor maps and navigation](https://github.com/Nanyou9/indoor-map/blob/main/README.en.md)

**Live demo**　[Parking navigation and car finder](https://brtmap.com/workspace/users/jianhaoyu-ai/indoor-parking-navigation/index.html)

On arrival, a driver wants a space near a lift. On departure, they need to find their car. This BRT Vue 3 app turns both parking recommendations and parked vehicle records into map destinations.

## How it works

For arrival, look for vacancies nearby or around a chosen facility. For the return trip, search with an approved test plate, select a record and inspect its location.

| Source | What to look for |
| --- | --- |
| [src/views/empty-parking-nav/](src/views/empty-parking-nav/) | Compare nearby-space and facility-based flows. |
| [src/api/modules/parking.js](src/api/modules/parking.js) | Compare space lookup, facility recommendations and `getParkedCars`. |
| [src/brtmap/map/empty-parking.js](src/brtmap/map/empty-parking.js) | Inspect how the map refreshes recommendations and checks the target space. |
| [src/views/find-car/Index.vue](src/views/find-car/Index.vue) | Follow result selection, duration display and `navigateToCar`. |

## Run locally

### Data and publication

This source distribution excludes deployment data. Supply authorized JSON files under `public/local-data/` in each app before running. The code builds without data, but maps require it.

- `project.json` contains `code: 0`, `result.building`, `result.applications` and `result.functions`. Set the top-level `productApiOrigin` to the authorized HTTPS origin without a path or trailing slash.
- `responses.json` maps non-product paths to saved responses such as categories and search terms.
- `places.json` includes the `all` POI array and grouped lists.

Optional site artwork and settings can be exported from `src/site.local.js`. Keep server secrets out of browser code. Development and preview bind to loopback by default. **The browser and local builds can access deployment data and artwork. Do not distribute the working tree or dist.** Use separately cleared demo data and restricted browser credentials for public hosting.

Use Node.js 22 and npm. The Vue 3 app reads a local project snapshot. No project signature is required.

Retrieve project metadata privately using your authorized signature. Remove signatures and account fields before saving it. Edit `result.name` and `result.nameEn` locally. The browser reads `project.json` without transmitting a project signature.

> Product information, system settings and other product-ID requests use the online service with no snapshot fallback. Main product IDs come from `applications`, and feature IDs such as parking come from `functions`. POI search and categories stay local. The map SDK and basemap require connectivity. Use only authorized test data.

[`src/config.js`](src/config.js) · [`public/config.js`](public/config.js)

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. In the same directory as `package.json`, run `npm run build` to generate `dist/`, then `npm run preview` to preview it.

## Try it

Compare the vacancy count on each floor with live IDLE records. Plate lookup sends the input to the parking service. Use authorized test plates only.

## Frequently asked questions

### Can a floor plan alone locate a car by plate?

Plate lookup requires a parking service that associates vehicles with bays. Check the parking product configuration and the mapping from records to POIs.

### Does a recommendation reserve a bay?

Recommendations guide the driver. Occupancy may change en route, so check again before arrival. Mask real plates in screenshots.

## Related examples

| Example | What you can learn |
| --- | --- |
| [Shopping mall directory](https://github.com/Nanyou9/mall-indoor-map/blob/main/README.en.md) | Browse stores by area, category or initial and navigate to a branch |
| [Touchscreen kiosks](https://github.com/Nanyou9/indoor-map-kiosk/blob/main/README.en.md) | Choose a display layout and test QR handoff |

## Usage and licensing

This repository contains front-end examples that depend on BRT services. Confirm permissions for the source, SDK, maps and content before reuse or distribution. Remove customer identifiers and unauthorized signatures from public configuration and screenshots.
