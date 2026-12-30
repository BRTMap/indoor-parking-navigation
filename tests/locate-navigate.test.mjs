import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import * as vue from 'vue';
import { renderToString } from '@vue/server-renderer';
import { createServer } from 'vite';
import vuePlugin from '@vitejs/plugin-vue';
import * as navOptions from '../src/brtmap/navigation/options.js';
import { getOnlineLocationOptions } from '../src/brtmap/location/options.js';

async function moduleAt(file, dependencies, globals = {}) {
  const context = vm.createContext({ ...globals });
  const module = new vm.SourceTextModule(await readFile(file, 'utf8'), { context });
  await module.link(name => {
    const exports = dependencies[name];
    if (!exports) throw new Error(`Unexpected dependency ${name}`);
    return new vm.SyntheticModule(Object.keys(exports), function () {
      Object.entries(exports).forEach(([key, value]) => this.setExport(key, value));
    }, { context });
  });
  await module.evaluate();
  return module.namespace;
}
const i18n = { global: { t: (key, values) => `${key}${values?.field || ''}` } };
const payload = {
  location: { minRssi: '-88', gps: 'false', inertance: 'false', coordType: 'BD09', routeSnap: 'true', snapDistance: '6', gnss: 'true', gnssPriority: 'false', enableLocateSmooth: 'false' },
  walk: { earlyDistance: '3', initZoom: '20', initPitch: '0', voiceStatus: 'false', simulateInertanceSpeed: '3', directionPlanning: 'true' },
};
async function apiHarness(request) {
  return moduleAt('src/api/modules/locate-navigate.js', {
    'brt-utils': { GetSystem: () => ({ platform: 'android', env: 'devapp' }) },
    '@/api/request': { default: request }, '@/i18n': { default: i18n },
  });
}

test('API uses the active product and OS/runtime; conversion preserves false and zero', async () => {
  let captured;
  const api = await apiHarness(async (...args) => { captured = args; return { code: 0, result: payload }; });
  const config = await api.getLocateNavigateConfig('current-product');
  assert.equal(captured[0], '/c-client/h5-template/product/current-product/config/locate-navigate');
  assert.equal(captured[1].params.os, 'android'); assert.equal(captured[1].params.runtime, 'devapp');
  assert.equal(config.location.minRssi, -88); assert.equal(config.location.gps, false);
  assert.equal(config.walk.initPitch, 0); assert.equal(config.walk.voiceStatus, false);
  assert.equal(config.drive, undefined);
  for (const platform of ['ios', 'android']) for (const env of ['wechat', 'devapp']) {
    const client = api.resolveLocateNavigateClient({ platform, env });
    assert.equal(client.os, platform); assert.equal(client.runtime, env);
  }
});

test('empty modes disable navigation; request/typing failures are not converted to empty success', async () => {
  const api = await apiHarness(async () => ({ code: 0, result: {} }));
  assert.equal(Object.keys(await api.getLocateNavigateConfig('product')).length, 0);
  assert.equal(Object.keys(api.normalizeLocateNavigateConfig({ walk: {}, drive: null })).length, 0);
  assert.throws(() => api.normalizeLocateNavigateConfig({ walk: { initZoom: 'bad' } }), /walk.initZoom/);
  assert.throws(() => api.normalizeLocateNavigateConfig({ location: { gps: '1' } }), /location.gps/);
  const failed = await apiHarness(async () => ({ code: 1, message: 'service failed' }));
  await assert.rejects(failed.getLocateNavigateConfig('product'), /service failed/);
  const network = await apiHarness(async () => { throw new Error('network failed'); });
  await assert.rejects(network.getLocateNavigateConfig('product'), /network failed/);
});

test('startup loads local parameters without a project signature', async () => {
  const order = [];
  const api = {
    getProject: async (...args) => { assert.equal(args.length, 0); order.push("project"); return { result: { id: 'project', applications: [{ code: 'c-client', id: 'active-product' }] } }; },
    getProduct: async id => { order.push(`product:${id}`); return { result: { state: 'OPEN', expireTime: null } }; },
    getSystemConfig: async () => { order.push('system'); return { result: {} }; },
    getLocateNavigateConfig: async id => { order.push(`online:${id}`); return { walk: { earlyDistance: 3 } }; },
  };
  const mod = await moduleAt('src/pinia/stores/appStore.js', {
    vue, pinia: { defineStore: (_, setup) => setup }, 'brt-utils': { GetParams() {} },
    '@/config': { default: { baseCode: 'c-client' } }, '@/api': api,
  }, { document: {}, console });
  const store = mod.useAppStore(); await store.initGlobalSetting();
  assert.deepEqual(order, ['project', 'product:active-product', 'system', 'online:active-product']);
  assert.equal(store.locateNavigate.value.walk.earlyDistance, 3);
});

test('Location receives SDK option names including GNSS priority and route snap distance', async () => {
  const api = await apiHarness();
  const config = api.normalizeLocateNavigateConfig(payload);
  const options = getOnlineLocationOptions(config.location);
  assert.equal(options.GPS, false); assert.equal(options.inertance, false);
  assert.equal(options.GNSS.priority, false); assert.equal(options.routeSnap.snapDistance, 6);
  assert.equal(options.coordType, 'BD09'); assert.equal(options.gps, undefined);
  let received;
  class Location { constructor(value) { received = value; } on() {} }
  const mod = await moduleAt('src/brtmap/location/index.js', {
    '@/config': { default: { cdns: { location: { api: {} } } } },
    '@/pinia': { useAppStore: () => ({ project: { building: { id: 'building', token: 'token' } }, locateNavigate: config }) },
    '@/brtmap/map': { outdoorSetting: { mapType: 'amap' } },
    '@/assets/map/locate.png': { default: '' }, '@/assets/map/locate-virtual.png': { default: '' }, '@/assets/map/locate-gps.png': { default: '' },
    './options': { getOnlineLocationOptions },
  }, { window: { brtloc: { Config: {}, Location }, dispatchEvent() {} }, CustomEvent: class {} });
  await mod.createLocation({});
  assert.equal(received.GPS, false); assert.equal(received.coordType, 'BD09');
  assert.equal(received.buildingID, 'building'); assert.equal(received.GNSS.priority, false);
});

test('online camera values win, including zero; simulation retains configured end distance', () => {
  const camera = navOptions.getOnlineNavigationCamera({ initZoom: 0, initPitch: 0 }, { zoom: 20, pitch: 30 }, {});
  assert.deepEqual(camera, { zoom: 0, pitch: 0 });
  const navigation = { earlyDistance: 3, simulate() { this.started = true; } };
  navOptions.startSimulation(navigation, { simulateInertanceSpeed: 3 });
  assert.equal(navigation.inertanceSpeed, 3); assert.equal(navigation.earlyDistance, 3);
  assert.equal(navigation.started, true);
  const settings = navOptions.getOnlineNavigationOptions({ voiceStatus: false, earlyDistance: 0 });
  assert.equal(settings.voice, false); assert.equal(settings.earlyDistance, 0);
});

test('changing mode restores SDK defaults instead of inheriting the previous mode', async () => {
  class Marker { addTo() { return this; } show() {} hide() {} }
  class Navigation {
    constructor(options) { Object.assign(this, { earlyDistance: 5, yawDistance: 10, lowRssiTip: true, voice: true, inertanceSpeed: 1.5 }, options); }
    addTo() { return this; }
  }
  const mod = await moduleAt('src/brtmap/navigation/index.js', {
    '@/config': { default: { cdns: { navigation: { api: {} } } } },
    '@/api': { getCrossFloorImages: () => Promise.resolve({ result: [] }) },
    '@/pinia': { useAppStore: () => ({}) }, './options': navOptions,
    ...Object.fromEntries(['nav-icon-zh', 'nav-icon-en', 'nav-normal', 'nav-car'].map(name => [`@/assets/map/${name}.png`, { default: '' }])),
  }, { window: { brtmap: { Navigation, Symbol: { Marker } }, dispatchEvent() {} }, CustomEvent: class {} });
  const { $navigation } = await mod.createNavigation({});
  mod.applyNavigationSettings({ earlyDistance: 3, voiceStatus: false, lowRssiTip: false });
  assert.equal($navigation.earlyDistance, 3); assert.equal($navigation.voice, false);
  mod.applyNavigationSettings({ yawDistance: 20 });
  assert.equal($navigation.yawDistance, 20); assert.equal($navigation.earlyDistance, 5);
  assert.equal($navigation.voice, true); assert.equal($navigation.lowRssiTip, true);
});

test('snapshot loading stays local and does not fall back to a remote project', async () => {
  const calls = [];
  const globals = {
    URL, structuredClone, document: { baseURI: 'http://localhost/example/' },
    fetch: async url => { calls.push(url.href); return { ok: false }; },
  };
  const api = await moduleAt('src/api/snapshot.js', {}, globals);
  await assert.rejects(api.getProject(), /project.json/);
  assert.deepEqual(calls, ['http://localhost/example/local-data/project.json']);
  const map = await moduleAt('src/brtmap/map/map.js', {
    '@/config': { default: { cdns: { map: { api: {} } } } }
  }, { window: { brtmap: { Config: { set baseURL(value) { assert.fail('unexpected SDK override'); } } } } });
  map.configureMapSDK();
});

test('the navigation SDK only receives the simulation mode', () => {
  const modes = [];
  const navigation = { startNavi(mode) { modes.push(mode); } };
  for (const settings of [payload.walk, payload.drive, undefined]) {
    navOptions.startSimulation(navigation, settings);
  }
  assert.deepEqual(modes, [3, 3, 3]);
});

test('route types affect planning but the only navigation action is simulation', async () => {
  const server = await createServer({ configFile: false, plugins: [vuePlugin()], optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false }, logLevel: 'error' });
  try {
    const Header = (await server.ssrLoadModule('/src/components/map-route-planning/modules/HeaderModule.vue')).default;
    const Footer = (await server.ssrLoadModule('/src/components/map-route-planning/modules/FooterModule.vue')).default;
    const t = value => typeof value === 'object' ? value.zh : value;
    for (const config of [{}, { walk: { earlyDistance: 3 } }, { drive: { earlyDistance: 4 } }, { walk: { earlyDistance: 3 }, drive: { earlyDistance: 4 } }]) {
      const availableModes = ['walk', 'drive'].filter(mode => navOptions.hasNavigationMode(config, mode));
      const routeMode = navOptions.resolveRouteMode('drive', config);
      const header = await renderToString(vue.createSSRApp(Header, { headerVisible: true, searchVisible: false, routeMode, availableModes, t }));
      assert.equal(header.includes('步行'), availableModes.length > 1 && availableModes.includes('walk'));
      assert.equal(header.includes('车行'), availableModes.length > 1 && availableModes.includes('drive'));
      const footer = await renderToString(vue.createSSRApp(Footer, {
        footerVisible: true, planning: false, startPoi: {}, endPoi: {}, routeStatus: 2, routeOptions: [], t,
      }));
      assert.ok(footer.includes('模拟导航'));
      assert.equal(footer.match(/<button\b/g)?.length, 1);
      assert.doesNotMatch(footer, /步行导航|车行导航|AR导航/);
    }
  } finally { await server.close(); }
});
