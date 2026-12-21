[![智石科技 · 西安奥体中心室内外导航](docs/readme/cover.webp)](https://brtbeacon.cn/)

# BRT · 停车场导航与反向寻车

简体中文 · [English](README.en.md)　/　返回主仓库 · [室内地图与导航](https://github.com/Nanyou9/indoor-map/blob/main/README.md)　·　[智石科技官网](https://brtbeacon.cn/)

[重庆智石网络科技有限公司](https://brtbeacon.cn/next/about)专注于数字空间技术，将室内地图与物联网定位结合起来。商场、医院和展馆可以在同一张地图上为访客提供找店、导诊和路线指引，也可以用它管理场内人员和资产。

[智石停车场寻车系统](https://brtbeacon.cn/next/findcar)把找车位和找车放在同一张停车场地图上。入场时，车主可以找附近的空位，或优先选择电梯等设施周边的车位。离场时，可以按车牌查询停车位置，再规划步行路线。

## 线上体验

<p align="center">
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/indoor-parking-navigation/index.html"><strong>停车场导航与反向寻车</strong><br><img src="docs/readme/qr/indoor-parking-navigation.png" width="212" alt="停车场导航与反向寻车体验二维码"></a>
</p>

## 源码入口

| 源码入口 | 阅读重点 |
| --- | --- |
| [src/views/empty-parking-nav/](src/views/empty-parking-nav/) | 对比附近空位和按设施选位的页面入口。 |
| [src/api/modules/parking.js](src/api/modules/parking.js) | 区分车位查询、设施推荐和 `getParkedCars` 车辆查询。 |
| [src/brtmap/map/empty-parking.js](src/brtmap/map/empty-parking.js) | 查看地图如何刷新推荐结果并检查目标车位状态。 |
| [src/views/find-car/Index.vue](src/views/find-car/Index.vue) | 跟踪结果选择、停车时长显示及 `navigateToCar`。 |

## 本地运行

使用 Node.js 22 和 npm。

```sh
npm ci
npm run dev
```

在工程目录执行 `npm run build` 生成 `dist/`，运行 `npm run preview` 预览构建结果。

## 相关应用示例

| 选择示例 | 适合解决的问题 |
| --- | --- |
| [商场地图与店铺导购](https://github.com/Nanyou9/mall-indoor-map/blob/main/README.md) | 按品牌、区域或首字母找店，再导航到门店 |
| [触摸导引屏](https://github.com/Nanyou9/indoor-map-kiosk/blob/main/README.md) | 在导引屏上规划路线，扫码后在手机上继续导航 |

## 合作品牌

<table>
  <tr>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/onepark.png" width="132" alt="湾悦城"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/shanghai-metro.png" width="102" alt="上海地铁"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/shenzhen-metro.png" width="132" alt="深圳地铁"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/nanning-airport.png" width="132" alt="南宁吴圩国际机场"></a></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/xian-olympic.png" width="132" alt="西安奥体中心"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/shenzhen-world.png" width="132" alt="深圳国际会展中心"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/jinan-hospital.png" width="132" alt="济南市中心医院"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/tongji.png" width="105" alt="同济大学"></a></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/baidu.png" width="98" alt="百度"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/china-telecom.png" width="114" alt="中国电信"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/alibaba.png" width="114" alt="阿里巴巴"></a></td>
    <td align="center" valign="middle" width="25%"><a href="https://brtbeacon.cn/next/about#partners"><img src="docs/readme/partners/wechat.png" width="114" alt="微信"></a></td>
  </tr>
</table>

[查看智石官网的全部合作品牌](https://brtbeacon.cn/next/about#partners)

## 使用与授权

本示例依赖 BRT 服务。复用或分发前，请确认源码、SDK、地图和图片的授权范围。各品牌标识归其权利人所有。
