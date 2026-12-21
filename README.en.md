[![BRT indoor and outdoor wayfinding at Xi’an Olympic Sports Center](docs/readme/cover.webp)](https://brtbeacon.cn/)

# BRT · Parking guidance and car finder

[简体中文](README.md) · English　/　Main repository · [Indoor maps and navigation](https://github.com/Nanyou9/indoor-map/blob/main/README.en.md)　·　[Official website](https://brtbeacon.cn/)

[智石科技 (BRT)](https://brtbeacon.cn/next/about) develops indoor mapping and positioning technology in Chongqing, China. Its maps help visitors find their way around malls, hospitals and exhibition halls. Venue operators can use the same maps to locate staff and equipment.

[BRT parking guidance](https://brtbeacon.cn/next/findcar) helps drivers find a space on arrival and return to their car later. The demo shows nearby spaces and spaces close to facilities such as lifts. On the way back, drivers can look up the parking location by plate number and plan a walking route.

## Live demo

<p align="center">
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/indoor-parking-navigation/index.html"><strong>Parking navigation and car finder</strong><br><img src="docs/readme/qr/indoor-parking-navigation.png" width="212" alt="Scan to open Parking navigation and car finder"></a>
</p>

## Source guide

| Source | What to look for |
| --- | --- |
| [src/views/empty-parking-nav/](src/views/empty-parking-nav/) | Compare nearby-space and facility-based flows. |
| [src/api/modules/parking.js](src/api/modules/parking.js) | Compare space lookup, facility recommendations and `getParkedCars`. |
| [src/brtmap/map/empty-parking.js](src/brtmap/map/empty-parking.js) | Inspect how the map refreshes recommendations and checks the target space. |
| [src/views/find-car/Index.vue](src/views/find-car/Index.vue) | Follow result selection, duration display and `navigateToCar`. |

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` in the app directory to generate `dist/` and `npm run preview` to preview the build.

## Related examples

| Example | What you can learn |
| --- | --- |
| [Shopping mall directory](https://github.com/Nanyou9/mall-indoor-map/blob/main/README.en.md) | Browse stores by area, category or initial and navigate to a branch |
| [Touchscreen kiosks](https://github.com/Nanyou9/indoor-map-kiosk/blob/main/README.en.md) | Plan a route on a kiosk and continue on a phone |

## Selected partners

<table>
  <tr>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/onepark.png" width="132" alt="OnePark"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/shanghai-metro.png" width="102" alt="Shanghai Metro"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/shenzhen-metro.png" width="132" alt="Shenzhen Metro"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/nanning-airport.png" width="132" alt="Nanning Wuxu International Airport"></a></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/xian-olympic.png" width="132" alt="Xi’an Olympic Sports Center"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/shenzhen-world.png" width="132" alt="Shenzhen World Exhibition and Convention Center"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/jinan-hospital.png" width="132" alt="Jinan Central Hospital"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/tongji.png" width="105" alt="Tongji University"></a></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/baidu.png" width="98" alt="Baidu"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/china-telecom.png" width="114" alt="China Telecom"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/alibaba.png" width="114" alt="Alibaba"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/wechat.png" width="114" alt="WeChat"></a></td>
  </tr>
</table>

[View the full partner list on the BRT website](https://brtbeacon.cn/next/about#partners)

## Usage and licensing

This example uses BRT services. Check the permissions for the source code, SDK, maps and images before reuse or redistribution. Brand marks belong to their respective owners.
