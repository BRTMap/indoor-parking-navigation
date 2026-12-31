# Car finder and indoor parking navigation · BRTMap

Drivers can look up a plate or a space number and set the parking space as their destination on the indoor map.

**[Try the car finder](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-parking-navigation/index.html)** · **[Discuss parking integration on WeChat](#contact)** · [Integration](#setup) · [简体中文](README.md)

| Scan for mobile | Try it |
| :---: | :---: |
| <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-parking-navigation/index.html"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/qr/indoor-parking-navigation.png" width="148" alt="Scan to open Parking navigation and car finder"></a> | Enter part of a plate to see five simulated matches. Pick a space and set it as the destination. Live vehicle lookup requires a parking system. |

**Selected BrightBeacon partners** · [More partners](https://brtbeacon.cn/next/about#partners)

<table>
  <tr>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-63.png" width="110" alt="Keytop"></td>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-67.png" width="110" alt="AKE"></td>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-68.png" width="110" alt="Fujica"></td>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-64.png" width="93" alt="Hikvision"></td>
  </tr>
</table>

[BrightBeacon](https://brtbeacon.cn/next/about) · [Parking solutions](https://brtbeacon.cn/next/findcar) · [All 9 demos](https://github.com/BRTMap/indoor-map-examples/blob/main/README.en.md#demos)

## Plate and space lookup

Enter a full plate for simulated vehicle details or switch to a space number to find it on the map.

**How do I connect a parking system?**

Map each parking space number to a POI and verify the destination by building, floor and space. The [car finder](src/views/find-car/Index.vue) also supports direct lookup by space number.

<a name="setup"></a>

## Use your own venue

Verify your building ID and map token in the [BRT Open Platform](https://open.brtmap.com) under 建筑与地图 → 建筑管理.

[Map API](https://help.brtmap.com/docs/js/brtmap/BRTMAP.html) · [Positioning](https://help.brtmap.com/docs/js/brtloc/BRTLOC.html) · [SDK playground](https://help.brtmap.com/online-example-threejs/index.html) · [BrightBeacon](https://brtbeacon.cn/)

If you need a project configuration, try the live demo or [request evaluation access](#contact).

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` in the app directory to generate `dist/` and `npm run preview` to preview the build.

Run the tests with Node.js 22 after installing dependencies. The car finder tests require an authorized `public/local-data/places.json` with at least five mapped parking spaces.

```sh
node --experimental-vm-modules --test tests/*.test.mjs
```

## Source guide

| Source | What to look for |
| --- | --- |
| [src/api/modules/parking.js](src/api/modules/parking.js) | Look up spaces and live availability. |
| [src/views/find-car/demoCars.js](src/views/find-car/demoCars.js) | See how simulated plates are matched to map spaces. |
| [src/views/find-car/Index.vue](src/views/find-car/Index.vue) | Follow result selection, duration display and `navigateToCar`. |

## Contact

For indoor mapping, multi-floor routing or on-site positioning, email [cloud@brtbeacon.com](mailto:cloud@brtbeacon.com) or scan the QR code below to add us on WeChat. In your friend request, include **BRTMap + project type**, for example, “BRTMap exhibition guide”.

<img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/wechat.png" alt="Scan to add us on WeChat" width="240" />

## Usage and licensing

The original sample application code in this repository is licensed under the [Apache License 2.0](LICENSE). You may use, modify and distribute it, including in commercial projects, subject to the license. When redistributing the code, include a copy of the license, mark modified files and retain applicable notices as required by Section 4. See [NOTICE](NOTICE) for attribution.

This license covers only the original sample code. Check the terms for other resources separately.

- The BRTMap mapping, positioning and navigation SDKs, building maps, point of interest (POI) data and online services have separate terms. Use your own authorized API keys and access tokens for deployment.
- BRTMap and other brand names, trademarks and logos belong to their respective owners. Follow the applicable trademark rules when using them.
- Assets such as images, videos and fonts, as well as third-party dependencies, are subject to their own licenses.
