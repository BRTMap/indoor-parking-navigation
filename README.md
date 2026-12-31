# 停车场反向寻车与车位导航 · BRTMap

车主可以用车牌号或车位号查找停车位置，在室内地图上将车位设为导航终点。

**[体验反向寻车](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-parking-navigation/index.html)** · **[微信咨询停车系统对接](#联系方式)** · [接入说明](#setup) · [English](README.en.md)

| 扫码体验手机端 | 试一试 |
| :---: | :---: |
| <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-parking-navigation/index.html"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/qr/indoor-parking-navigation.png" width="148" alt="停车场导航与反向寻车体验二维码"></a> | 输入部分车牌，查看 5 条模拟结果，选中车位后设为终点。演示不查询真实车辆，实车查询需对接停车系统。 |

**智石科技 · 部分合作品牌** · [查看更多合作品牌](https://brtbeacon.cn/next/about#partners)

<table>
  <tr>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-63.png" width="110" alt="科拓停车"></td>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-67.png" width="110" alt="艾科智泊"></td>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-68.png" width="110" alt="富士智能"></td>
    <td align="center" width="25%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/partners/brand-64.png" width="93" alt="海康威视"></td>
  </tr>
</table>

[智石科技](https://brtbeacon.cn/next/about) · [停车场寻车方案](https://brtbeacon.cn/next/findcar) · [全部 9 个示例](https://github.com/BRTMap/indoor-map-examples#demos)

## 车牌与车位查询

输入完整车牌可查看模拟车辆详情。也可以切换到车位号查询，直接在地图上找车位。

**如何对接真实车位？**

将停车系统的车位号与地图 POI 对应起来，按建筑、楼层和车位编号核对终点。也可在[寻车页面](src/views/find-car/Index.vue)直接查询车位号。

<a name="setup"></a>

## 接入自己的建筑

从[智石开放平台](https://open.brtmap.com)的「建筑与地图 → 建筑管理」核对建筑 ID 和地图访问令牌。

[地图 API](https://help.brtmap.com/docs/js/brtmap/BRTMAP.html) · [室内定位](https://help.brtmap.com/docs/js/brtloc/BRTLOC.html) · [SDK 交互示例](https://help.brtmap.com/online-example-threejs/index.html) · [智石科技官网](https://brtbeacon.cn/)

还没有项目配置？可以先在线体验，或[申请试用配置](#联系方式)。

## 本地运行

使用 Node.js 22 和 npm。

```sh
npm ci
npm run dev
```

在工程目录执行 `npm run build` 生成 `dist/`，运行 `npm run preview` 预览构建结果。

安装依赖后使用 Node.js 22 运行测试。寻车测试需要配置获授权的 `public/local-data/places.json`，其中至少要有 5 个带坐标的有效车位。

```sh
node --experimental-vm-modules --test tests/*.test.mjs
```

## 源码入口

| 源码入口 | 阅读重点 |
| --- | --- |
| [src/api/modules/parking.js](src/api/modules/parking.js) | 查看车位查询与实时余位接口。 |
| [src/views/find-car/demoCars.js](src/views/find-car/demoCars.js) | 查看模拟车牌与地图车位的匹配逻辑。 |
| [src/views/find-car/Index.vue](src/views/find-car/Index.vue) | 跟踪结果选择、停车时长显示及 `navigateToCar`。 |

## 联系方式

如需室内地图制作、跨楼层路网配置或现场定位接入，请邮件联系 [cloud@brtbeacon.com](mailto:cloud@brtbeacon.com)，或用微信扫描下方二维码添加好友。添加时请备注 **BRTMap + 项目类型**，例如「BRTMap 展馆导览」。

<img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-parking-navigation/docs/readme/wechat.png" alt="微信添加好友二维码" width="240" />

## 使用与授权

本仓库的原创示例应用源码采用 [Apache License 2.0](LICENSE)。遵守协议即可使用、修改和分发这些代码，包括用于商业项目。再分发时，请按协议第 4 条附上协议副本、标明修改过的文件，并保留适用的声明。署名信息见 [NOTICE](NOTICE)。

开源授权仅涵盖上述源码。使用其他资源时，请分别确认授权范围。

- BRTMap 地图、定位和导航 SDK，以及建筑地图、兴趣点（POI）数据和在线服务，适用各自的授权条款。部署时请使用自己获授权的 API 密钥和访问令牌。
- BRTMap 和其他品牌的名称、商标及标识归各自权利人所有。使用品牌标识须遵守相应的商标规则。
- 图片、视频、字体等素材及第三方依赖适用各自的许可条款。
