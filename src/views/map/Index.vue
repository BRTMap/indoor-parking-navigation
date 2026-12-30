<template>
  <div :class="['map-page', { 'bottom-search': bottomSearch }]" :inert="Boolean(recommendation)">
    <div ref="mapRef" class="map-container"></div>
    <PageError v-if="poiError">{{ poiError }}</PageError>
    <p v-if="mapStatusLoading" class="map-sync-status" role="status">{{ i18n.global.t("home.loading") }}</p>
    <PageError v-else-if="mapError">{{ mapError }}</PageError>
    <EmptyParkingStatusBar
      :spaces="spaces"
      :floor-id="floorId"
      :visible="parkingStatusVisible"
      :bottom-search="bottomSearch"
      @close="parkingEnabled = false"
    />
    <Teleport to="body">
      <EmptyParkingNavBar
        :visible="Boolean(recommendation)"
        :poi="recommendation"
        auto-recommend
        @update:visible="recommendation = null"
        @goto="goToRecommendedParking"
      />
    </Teleport>
    <MapModels />
    <MapStickers />
    <MapControlTransition direction="left">
      <CompassControl
        v-show="!recommendation && !navigating && !navigationEnded && !routePlanningVisible"
      />
    </MapControlTransition>
    <MapControlTransition direction="right">
      <QuickMenuBar
        v-show="!recommendation && !navigating && !navigationEnded && !routePlanningVisible"
      />
    </MapControlTransition>
    <MapControlTransition direction="left">
      <FloorControl v-show="!recommendation && !navigating && !navigationEnded && !searching" />
    </MapControlTransition>
    <MapControlTransition direction="right">
      <LocateButton ref="locateButtonRef" v-show="!recommendation && !navigating && !navigationEnded && !searching" />
    </MapControlTransition>
    <MapControlTransition direction="top">
      <MapSearch
        v-show="!recommendation && !navigating && !navigationEnded && !routePlanningVisible"
        :show-page-back="showPageBack"
        ref="searchRef"
        @back="goBack"
        @body-visible="searching = $event"
      />
    </MapControlTransition>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  onActivated,
  onDeactivated,
  ref,
  shallowRef,
  onBeforeUnmount,
  watch,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  createLocation,
  createMap,
  destroyLocation,
  destroyMap,
  mapReady,
  readPoiDetail,
  requestCompassAuthorization,
} from "@/brtmap";
import { focusPoiOnMap } from "@/brtmap/map/route";
import { getGuideScreenInfo, getPoiDetail } from "@/api";
import { useAppStore } from "@/pinia";
import components from "@/components";
import i18n from "@/i18n";
import MapSearch from "@/modules/search";
import CompassControl from "./components/CompassControl.vue";
import FloorControl from "./components/FloorControl.vue";
import LocateButton from "./components/LocateButton.vue";
import QuickMenuBar from "./components/QuickMenuBar.vue";
import MapControlTransition from "./components/MapControlTransition.vue";
import MapModels from "./components/MapModels.vue";
import { useMapEmptyParking } from "@/brtmap/map/empty-parking";
import EmptyParkingStatusBar from "./components/EmptyParkingStatusBar.vue";
import EmptyParkingNavBar from "./components/EmptyParkingNavBar.vue";
import MapStickers from "./components/MapStickers.vue";
//
const route = useRoute();
const router = useRouter();
const goBack = () => window.history.state?.back ? router.back() : router.replace("/find-car");
const appStore = useAppStore();
const mapRef = ref(null);
const searchRef = ref(null);
const locateButtonRef = ref(null);
const routePlanningVisible = ref(false);
const navigating = ref(false);
const navigationEnded = ref(false);
const searching = ref(false);
const syncLoading = ref(false);
const poiError = ref("");
let poiErrorTimer;
let poiErrorMap;

const clearPoiError = () => {
  window.clearTimeout(poiErrorTimer);
  poiError.value = "";
};

const showPoiError = (error) => {
  if (route.path !== "/map") return;
  clearPoiError();
  poiError.value = error?.message || i18n.global.t("map.poiDetailLoadError");
  poiErrorTimer = window.setTimeout(clearPoiError, 3000);
};
const showPageBack = computed(
  () =>
    router.getRoutes().find((item) => item.path === "/")?.redirect !== "/map",
);
const mapActive = ref(false);
const parkingMap = shallowRef(null);
const parkingTarget = shallowRef(null);
const {
  enabled: parkingEnabled, spaces, floorId, loading: parkingLoading,
  statusNotice, recommendationNotice, recommendation,
} = useMapEmptyParking({ active: mapActive, map: parkingMap, target: parkingTarget });
const bottomSearch = computed(() => searchRef.value?.placement === "bottom");
const parkingStatusVisible = computed(() =>
  mapActive.value && parkingEnabled.value && !recommendation.value &&
  !searching.value && !routePlanningVisible.value && !navigating.value && !navigationEnded.value,
);
const mapStatusLoading = computed(() =>
  !recommendation.value && (syncLoading.value || (parkingStatusVisible.value && parkingLoading.value)),
);
const mapError = computed(() => {
  if (recommendation.value) return "";
  return recommendationNotice.value || (parkingStatusVisible.value ? statusNotice.value : "");
});
const goToRecommendedParking = (poi) => {
  if (navigating.value) {
    components.trigger("map-navi", "updateEnd", poi, (message) => {
      recommendationNotice.value = message;
    });
  } else {
    components.show("map-route-planning", {
      endPoi: poi, autoLocateStart: true, forceLocateStart: true,
      routeMode: "drive", trackParking: true,
    });
  }
};
const trackParkingTarget = (event) => {
  if (mapActive.value) parkingTarget.value = event.detail?.parkingPoi || null;
};

let handledPoiQueryKey = "";
let poiQueryRequest = 0;

const showSearch = () => {
  searchRef.value?.show();
};

const showRoutePlanning = () => {
  routePlanningVisible.value = true;
  searchRef.value?.suspend();
};

const hideRoutePlanning = () => {
  routePlanningVisible.value = false;
  showSearch();
};
const showNavi = () => {
  navigating.value = true;
  searchRef.value?.bodyHide();
  nextTick(() => mapReady((map) => map?.resize?.()));
};
const hideNavi = () => {
  parkingTarget.value = null;
  navigating.value = false;
  nextTick(() => mapReady((map) => map?.resize?.()));
};
const resetAfterNavigation = () => {
  routePlanningVisible.value = false;
  navigating.value = false;
  navigationEnded.value = false;
  searching.value = false;
  searchRef.value?.reset();
};
const getStoredPoi = (key) => {
  if (!key) return null;
  try {
    const poi = JSON.parse(sessionStorage.getItem(key) || "null");
    return poi?.BUILDING_ID === appStore.project.building.id ? poi : null;
  } catch {
    return null;
  }
};
const resolvePoiFromQuery = async (poiId, buildingId) => {
  if (!poiId || !appStore.projectId) return null;
  const activeBuildingId =
    buildingId ||
    appStore.project?.building?.id ||
    appStore.product?.buildingId;
  const response = await getPoiDetail(
    appStore.projectId,
    activeBuildingId,
    poiId,
  );
  return readPoiDetail(response);
};
const resolveGuideScreenStart = async (screenId) => {
  const product = appStore.project?.applications?.find(
    (item) => item.code === "guide-screen",
  );
  if (!product?.id) return null;
  const { result } = await getGuideScreenInfo(product.id, screenId);
  if (
    !result ||
    result.x == null ||
    result.y == null ||
    result.floorNumber == null
  )
    return null;
  return {
    ...result,
    BUILDING_ID: result.buildingID || appStore.project?.building?.id,
  };
};
const resolveCoordinateStart = ({ x, y, floor, name, nameEn }) => {
  const values = [x, y, floor];
  if (
    !values.every(
      (value) =>
        typeof value === "string" &&
        value.trim() &&
        Number.isFinite(Number(value)),
    )
  )
    return null;
  return {
    x: Number(x),
    y: Number(y),
    FLOOR_NUMBER: Number(floor),
    NAME: typeof name === "string" ? name : "",
    NAME_EN: typeof nameEn === "string" ? nameEn : "",
    BUILDING_ID: appStore.project?.building?.id || appStore.product?.buildingId,
  };
};
const parsePoiQuery = (query) => {
  const planning = String(query.type) === "2";
  const legacyRoute = planning && Boolean(query.endpoiid);
  const coordinateRoute =
    planning &&
    [query.x, query.y, query.floor].some((value) => value !== undefined);
  const syncedRoute = coordinateRoute || legacyRoute;
  const poiId = coordinateRoute
    ? query.poiId
    : legacyRoute
      ? query.endpoiid
      : query.poiid || query.poiId;
  return { planning, legacyRoute, coordinateRoute, syncedRoute, poiId };
};
const resolveTargetPoi = async (query, poiId) => {
  if (!poiId) return null;
  return (
    getStoredPoi(query.parkingPoiKey) ||
    resolvePoiFromQuery(poiId, query.buildingId)
  );
};
const handlePoiQuery = async (query, targetPoi) => {
  if (route.path !== "/map") return;
  const { planning, legacyRoute, coordinateRoute, syncedRoute, poiId } = parsePoiQuery(query);
  if (!poiId) {
    clearPoiError();
    poiQueryRequest += 1;
    handledPoiQueryKey = "";
    syncLoading.value = false;
    return;
  }
  const key = [
    poiId,
    query.poiid,
    query.screenId,
    query.buildingId,
    query.type,
    query.routeMode,
    query.parkingPoiKey,
    query.t,
    query.x,
    query.y,
    query.floor,
    query.name,
    query.nameEn,
  ].join("|");
  if (handledPoiQueryKey === key) return;
  clearPoiError();
  handledPoiQueryKey = key;
  const request = ++poiQueryRequest;
  syncLoading.value = syncedRoute || Boolean(query.poiid);
  const isCurrent = () => request === poiQueryRequest && route.path === "/map";
  try {
    const [poi, startPoi] = await Promise.all([
      targetPoi ?? resolveTargetPoi(query, poiId),
      coordinateRoute
        ? resolveCoordinateStart(query)
        : legacyRoute &&
          (query.poiid
            ? resolvePoiFromQuery(query.poiid, query.startBuildingId)
            : query.screenId && resolveGuideScreenStart(query.screenId)),
    ]);
    if (!isCurrent()) return;
    if (!poi || (syncedRoute && !startPoi)) return;
    await new Promise((resolve) => mapReady(resolve));
    if (!isCurrent()) return;
    locateButtonRef.value?.stopFollowing();
    if (planning) {
      const focused = await focusPoiOnMap(poi, {
        buildingID: query.buildingId,
        minZoom: query.parkingPoiKey ? 19 : undefined,
        isCurrent,
      });
      if (!isCurrent()) return;
      components.show("map-route-planning", {
        fitInitialRoute: !focused,
        startPoi: startPoi || undefined,
        endPoi: poi,
        autoLocateStart: !syncedRoute,
        forceLocateStart: !syncedRoute && Boolean(query.emptyParkingType),
        trackParking: !syncedRoute && Boolean(query.emptyParkingType),
        routeMode: (
          legacyRoute ? query.routeMode !== "drive" : query.routeMode === "walk"
        )
          ? "walk"
          : "drive",
      });
    } else {
      components.show("map-poi-detail", {
        ...poi,
        BUILDING_ID: poi.BUILDING_ID ?? poi.buildingID ?? poi.buildingId ?? query.buildingId,
        isDetail: true,
      });
    }
  } catch (error) {
    if (!isCurrent()) return;
    showPoiError(error);
    console.warn("[map sync] Failed to load POI or route", error);
  } finally {
    if (isCurrent()) syncLoading.value = false;
  }
};
const showNavigationEnded = () => {
  parkingTarget.value = null;
  routePlanningVisible.value = false;
  navigating.value = false;
  navigationEnded.value = true;
  searching.value = false;
  searchRef.value?.bodyHide();
};
//
onMounted(async () => {
  window.addEventListener("map-route-planning.show", showRoutePlanning);
  window.addEventListener("map-route-planning.hide", hideRoutePlanning);
  window.addEventListener("map-navi.prepare", showNavi);
  window.addEventListener("map-navi.start", showNavi);
  window.addEventListener("map-navi.start", trackParkingTarget);
  window.addEventListener("map-navi.parking-end", trackParkingTarget);
  window.addEventListener("map-navi.hide", hideNavi);
  window.addEventListener("map-navi.ended", showNavigationEnded);
  window.addEventListener("map-navi-ended.close", resetAfterNavigation);
  try {
    // 初次加载时建筑还未显示，直接用寻车终点楼层初始化地图。
    // SDK 首次加载时可能用默认楼层覆盖 setFloor，初始化和展示共用同一次 POI 查询。
    const query = route.query;
    const targetPoi = resolveTargetPoi(query, parsePoiQuery(query).poiId);
    void handlePoiQuery(query, targetPoi);
    const poi = await targetPoi.catch(() => null);
    if (!mapRef.value) return;
    const floorID = poi?.FLOOR_ID ?? poi?.floorID ?? poi?.floorId;
    const { $dom, $map } = await createMap({}, floorID ? { floorID } : {});
    await nextTick();
    mapRef.value?.appendChild($dom);
    $map?.resize();
    poiErrorMap = $map;
    poiErrorMap?.on?.("poi.detail-error", showPoiError);
    mapReady((readyMap) => { parkingMap.value = readyMap; });
    await createLocation($map);
    if (route.path === "/map") requestCompassAuthorization();
  } catch (error) {}
});
//
onActivated(() => {
  requestCompassAuthorization();
  parkingEnabled.value = true;
  mapActive.value = true;
  searchRef.value?.query(route.query);
  handlePoiQuery(route.query).catch(() => {});
  nextTick(() => {
    mapReady((map) => map?.resize?.());
  });
});

watch(
  () => route.query,
  (query) => {
    searchRef.value?.query(query);
    handlePoiQuery(query).catch(() => {});
  },
);

onDeactivated(() => {
  clearPoiError();
  mapActive.value = false;
  parkingTarget.value = null;
  navigationEnded.value = false;
  poiQueryRequest += 1;
  handledPoiQueryKey = "";
  syncLoading.value = false;
  components.hide([
    "map-poi-detail",
    "map-poi-intro",
    "map-route-planning",
    "map-navi",
    "map-navi-ended",
  ]);
  searchRef.value?.bodyHide();
  routePlanningVisible.value = false;
  navigating.value = false;
  searching.value = false;
});

onBeforeUnmount(() => { mapActive.value = false; });
onUnmounted(() => {
  clearPoiError();
  poiErrorMap?.off?.("poi.detail-error", showPoiError);
  window.removeEventListener("map-route-planning.show", showRoutePlanning);
  window.removeEventListener("map-route-planning.hide", hideRoutePlanning);
  window.removeEventListener("map-navi.prepare", showNavi);
  window.removeEventListener("map-navi.start", showNavi);
  window.removeEventListener("map-navi.start", trackParkingTarget);
  window.removeEventListener("map-navi.parking-end", trackParkingTarget);
  window.removeEventListener("map-navi.hide", hideNavi);
  window.removeEventListener("map-navi.ended", showNavigationEnded);
  window.removeEventListener("map-navi-ended.close", resetAfterNavigation);
  destroyLocation();
  destroyMap();
});
</script>

<style lang="less" scoped>
.map-page,
.map-container {
  width: 100%;
  height: 100%;
}

.map-page {
  position: relative;
  overflow: hidden;
  background: #f5f7fb;
}

.map-page.bottom-search { --map-search-content-top: 16px; }

.map-sync-status {
  position: absolute;
  left: 50%;
  bottom: 15%;
  z-index: 2;
  transform: translateX(-50%);
  width: max-content;
  max-width: 90%;
  padding: 8px 16px;
  border-radius: 8px;
  background: #fff;
  text-align: center;
}

</style>

<style>
body:has(.empty-parking-nav-layer) :is(
  .map-navi-header, .map-navi-footer,
  .brtcc-map-route-planning, .brtcc-map-poi-detail, .brtcc-map-poi-intro, .brtcc-map-navi-ended
) { visibility: hidden; }
</style>
