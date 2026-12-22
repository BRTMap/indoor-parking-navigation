[![BRT indoor and outdoor wayfinding at Xi’an Olympic Sports Center](docs/readme/cover.webp)](https://brtbeacon.cn/)

# Indoor parking navigation, space guidance and car finder · BRT

[简体中文](README.md) · English　/　Main repository · [Indoor maps and navigation](https://github.com/BRTBeacon/indoor-map)　·　[Official website](https://brtbeacon.cn/)

**Find an empty space on arrival and walk back to your car later.** This Vue 3 mobile web app combines indoor parking navigation with a parked car finder. Drivers can look for spaces near their current position or choose a landmark such as a lift.

[智石科技 (BRT)](https://brtbeacon.cn/next/about) develops indoor mapping, positioning and navigation tools. Explore [BRT parking guidance](https://brtbeacon.cn/next/findcar).

## How does the car finder switch from driving to walking?

On arrival, the parking guide uses indoor positioning and the chosen facility to recommend a space and plan a driving route. On return, open the [car finder](src/views/find-car/Index.vue), search by license plate or space number and select the destination to plan a walking route.

License plate lookup requires a parking service that links vehicles to spaces. Visitors who remember their space number can search for it directly.

## Live demo

<p align="center">
  <strong>Mobile web app</strong><br>
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/indoor-parking-navigation/index.html"><img src="docs/readme/qr/indoor-parking-navigation.png" width="212" alt="Scan to open Parking navigation and car finder"></a><br>
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/indoor-parking-navigation/index.html">https://brtmap.com/workspace/users/jianhaoyu-ai/indoor-parking-navigation/index.html</a>
</p>

## Source guide

| Source | What to look for |
| --- | --- |
| [src/views/empty-parking-nav/](src/views/empty-parking-nav/) | Compare nearby-space and facility-based flows. |
| [src/api/modules/parking.js](src/api/modules/parking.js) | Compare space lookup, facility recommendations and `getParkedCars`. |
| [src/brtmap/map/empty-parking.js](src/brtmap/map/empty-parking.js) | Inspect how the map refreshes recommendations and checks the target space. |
| [src/views/find-car/Index.vue](src/views/find-car/Index.vue) | Follow result selection, duration display and `navigateToCar`. |

## Integration requirements

To use your own venue, sign in to the [BRT Open Platform](https://open.brtmap.com). Under **建筑与地图 → 建筑管理** (Building Management), find the venue’s `buildingID` and its matching `token`.

| Developer guide | Integration |
| --- | --- |
| [BRTMap · Indoor maps](https://help.brtmap.com/docs/js/brtmap/BRTMAP.html) | Load the map SDK script and stylesheet, give the map container a width and height, then initialize `brtmap.Map`. |
| [BRTLoc · Indoor positioning](https://help.brtmap.com/docs/js/brtloc/BRTLOC.html) | For live mobile positioning, create `brtloc.Location` and listen for `location` and `compass` events to update position and heading. The guide covers H5 integration with WeChat Mini Programs, Alipay Mini Programs and native apps. |

Space recommendations require occupancy updates from the parking system. Plate lookup also needs records linking vehicles to spaces. The garage map should support separate driving and walking routes.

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
| [Shopping mall navigation](https://github.com/BRTBeacon/mall-indoor-map) | Browse stores by area, category or initial and navigate to a branch |
| [Touchscreen kiosks](https://github.com/BRTBeacon/indoor-map-kiosk) | Plan a route on a kiosk and continue on a phone |

## Business enquiries

Contact BRT for indoor mapping, positioning hardware or help integrating your venue.

- **Service hotline**　4000-999-023 (Monday to Friday, 09:00–18:00, China Standard Time)
- **Business email**　[jackray@brtbeacon.com](mailto:jackray@brtbeacon.com)
- **WeCom**　Scan the code below or visit the [BRT contact page](https://brtbeacon.cn/next/business).

<a href="https://brtbeacon.cn/next/business"><img src="docs/readme/wecom.png" width="168" alt="BRT customer service on WeCom"></a>

## Partners

<table>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-01.png" width="72" alt="China Resources"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-02.jpg" width="110" alt="Intime Department Store"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-03.jpg" width="110" alt="Wanda Plaza"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-04.jpg" width="76" alt="Outlet"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-05.jpg" width="106" alt="OCT"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-06.jpg" width="110" alt="Guangzhou International Medicine Port"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/onepark.png" width="110" alt="OnePark"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-08.jpg" width="96" alt="Joy City"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-09.jpg" width="110" alt="Vanke"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-10.jpg" width="88" alt="HaiYa Mega Mall"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-11.jpg" width="110" alt="The MixC"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-12.png" width="53" alt="Uniwalk"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-13.jpg" width="103" alt="Little Socium"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-14.jpg" width="107" alt="S Square"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-15.jpg" width="54" alt="China South City"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-16.jpg" width="110" alt="Doowin"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-17.jpg" width="70" alt="C&amp;D Group"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-18.jpg" width="95" alt="V city"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-19.jpg" width="72" alt="Hangzhou Tower 501"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-20.jpg" width="110" alt="Hometown"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-21.png" width="91" alt="Yiwu International Trade Market"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-22.jpg" width="91" alt="Sun Hung Kai Properties"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-23.png" width="110" alt="Times Square"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-24.png" width="91" alt="Guangzhou Railway Group"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/shanghai-metro.png" width="91" alt="Shanghai Metro"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-26.png" width="93" alt="Haikou Meilan International Airport"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-27.png" width="58" alt="Qingdao Jiaodong International Airport"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-28.png" width="91" alt="Changsha Huanghua International Airport"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/shenzhen-metro.png" width="110" alt="Shenzhen Metro"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-30.png" width="91" alt="China Academy of Railway Sciences"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-31.png" width="109" alt="Chengdu Railway Bureau"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/nanning-airport.png" width="110" alt="Nanning Wuxu International Airport"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-33.jpg" width="110" alt="Wuhan Railway Bureau"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-34.png" width="110" alt="Jinke Zhihuigu"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-35.jpg" width="91" alt="Singapore Changi Airport"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-36.png" width="110" alt="Cloud Park"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/xian-olympic.png" width="110" alt="Xi’an Olympic Sports Center"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-38.png" width="110" alt="Yantai Bajiaowan International Convention and Exhibition Center"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-39.png" width="110" alt="CHINAPLAS 2023"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/shenzhen-world.png" width="110" alt="Shenzhen World Exhibition and Convention Center"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-41.png" width="110" alt="Chengdu Cultural Center"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-42.png" width="110" alt="South China Book Festival"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-43.png" width="110" alt="Central Hospital of Jinzhou"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-44.png" width="110" alt="Mianyang Central Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-45.png" width="110" alt="The First Hospital of Lanzhou University"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-46.png" width="110" alt="Hunan Cancer Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/jinan-hospital.png" width="110" alt="Jinan Central Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-48.png" width="110" alt="Cangnan County People’s Hospital"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-49.png" width="110" alt="Shidong Hospital, Yangpu, Shanghai"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-50.png" width="110" alt="Haining Hospital of Traditional Chinese Medicine"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-51.png" width="110" alt="Tiantai County People’s Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-52.png" width="110" alt="Yulin Rehabilitation Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-53.png" width="110" alt="Zhoushan Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-54.png" width="110" alt="Yangpu Hospital of Traditional Chinese Medicine, Shanghai"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-55.png" width="110" alt="Dongsheng District People’s Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-56.png" width="110" alt="Anhui No. 2 Provincial People’s Hospital"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-57.png" width="110" alt="Y-SOFT"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-58.jpg" width="91" alt="Smart Heart"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-59.png" width="102" alt="City University of Hong Kong"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-60.png" width="76" alt="The Hong Kong Polytechnic University"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/tongji.png" width="110" alt="Tongji University"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-62.png" width="110" alt="Infinitus"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-63.png" width="110" alt="Keytop"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-64.png" width="93" alt="Hikvision"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-65.png" width="91" alt="HC360"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-66.png" width="91" alt="NVC Lighting"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-67.png" width="110" alt="AKE"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-68.png" width="110" alt="Fujica"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-69.png" width="91" alt="Gree"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-70.png" width="96" alt="Boosted Goal"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-71.png" width="91" alt="Dahua"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-72.png" width="91" alt="PwC"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-73.png" width="91" alt="Reformer"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-74.jpg" width="91" alt="Huawei"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/baidu.png" width="80" alt="Baidu"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/china-telecom.png" width="110" alt="China Telecom"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/brand-77.png" width="110" alt="China Unicom"></td>
    <td align="center" valign="middle" width="16%"><img src="docs/readme/partners/alibaba.png" width="91" alt="Alibaba"></td>
  </tr>
</table>

[Partners on the BRT website](https://brtbeacon.cn/next/about#partners)

## Usage and licensing

This example uses BRT services. Check the permissions for the source code, SDK, maps and images before reuse or redistribution. Brand marks belong to their respective owners.
