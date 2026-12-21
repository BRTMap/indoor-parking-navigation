# BRT · 停车场室内导航：空车位推荐与反向寻车

简体中文 · [English](README.en.md)　/　返回主仓库 · [室内地图与导航](https://github.com/Nanyou9/indoor-map/blob/main/README.md)

**线上体验**　[停车场导航与反向寻车](https://brtmap.com/workspace/users/jianhaoyu-ai/indoor-parking-navigation/index.html)

用户入场时想找靠近电梯的空位，离场时想找到自己的车。这个 BRT Vue 3 示例分别展示怎样把空车位推荐结果和车辆停放记录转换成地图目的地。

## 操作流程与源码入口

入场从空车位导航开始，选择附近或指定设施周边的车位。返程从寻车页开始，输入获准测试的车牌，选择记录并查看位置。

| 源码入口 | 阅读重点 |
| --- | --- |
| [src/views/empty-parking-nav/](src/views/empty-parking-nav/) | 对比附近空位和按设施选位的页面入口。 |
| [src/api/modules/parking.js](src/api/modules/parking.js) | 区分车位查询、设施推荐和 `getParkedCars` 车辆查询。 |
| [src/brtmap/map/empty-parking.js](src/brtmap/map/empty-parking.js) | 查看地图如何刷新推荐结果并检查目标车位状态。 |
| [src/views/find-car/Index.vue](src/views/find-car/Index.vue) | 跟踪结果选择、停车时长显示及 `navigateToCar`。 |

## 本地运行

### 数据与发布边界

本仓库仅分发前端源码。首次运行前，请将获准使用的三份 JSON 放入**各工程**的 `public/local-data/`。每个工程独立配置。缺少数据时仍能构建，但无法展示实际地图。

| 文件 | 内容 |
| --- | --- |
| `project.json` | 包含 `code: 0`、`result.building`、`result.applications`、`result.functions` 的项目信息，顶层 `productApiOrigin` 填写获准使用的 HTTPS 服务源地址（不带路径或末尾斜杠） |
| `responses.json` | 按路径保存的非产品接口响应，如分类、搜索词与地图附加资源 |
| `places.json` | `all` 地点数组和按业务分类的地点列表 |

站点图片和定制配置可通过 `src/site.local.js` 默认导出。切勿在前端写入服务端密钥。开发与预览默认限本机。**浏览器可以读取本机演示数据，构建产物也会包含这些数据和定制素材。请勿直接分发本地目录或 dist。** 如需公开演示，应另备已授权的示例数据和受限的浏览器凭据。

建议使用 Node.js 22 和 npm。项目基于 Vue 3、Vite、Pinia 和 Vue Router，直接读取本地项目快照，无需配置项目签名。

在本机使用授权签名获取项目信息后，从响应中移除签名及账号字段，只在本地修改 `result.name` 和 `result.nameEn`。浏览器启动时直接读取 `project.json`，不发送项目签名。

> 产品信息、系统配置和其他带产品 ID 的业务请求直接访问线上服务，失败时不使用旧快照。主产品 ID 取自 `applications`，寻车等功能 ID 取自 `functions`。POI 搜索、分类等继续读取本地文件。地图 SDK 和底图仍需联网。仅使用获准的测试数据，勿公开本地授权信息。

[`src/config.js`](src/config.js) · [`public/config.js`](public/config.js)

```sh
npm ci
npm run dev
```

打开 Vite 在终端打印的地址。在含有 `package.json` 的同一目录执行 `npm run build` 生成 `dist/`，再用 `npm run preview` 预览。

## 如何验证

查看各层空位数量，并与线上车位列表中的 IDLE 记录核对。车牌查询会将输入提交给停车服务，请只使用授权测试车牌。

## 常见问题

### 能只靠停车场平面图查车牌吗？

车牌查询依赖停车业务服务提供车辆与车位的关联。接入时需核对停车产品配置，以及返回位置与地图 POI 的对应关系。

### 推荐的车位是否已被预留？

推荐结果用于引导。车位可能在行驶途中被占用，应在到达前复核状态，演示截图请遮挡真实车牌。

## 相关应用示例

| 选择示例 | 适合解决的问题 |
| --- | --- |
| [商场地图与店铺导购](https://github.com/Nanyou9/mall-indoor-map/blob/main/README.md) | 按品牌、区域或首字母找店，再导航到门店 |
| [触摸导引屏](https://github.com/Nanyou9/indoor-map-kiosk/blob/main/README.md) | 为公共触摸屏选择布局并验证扫码接续 |

## 使用与授权

本仓库提供前端示例，运行依赖 BRT 服务。复用或分发前，请分别确认源码、SDK、地图和业务素材的授权范围。公开配置与截图前请移除客户标识和未经授权的签名。
