<template>
  <div class="brtcc-map-search" :class="{ 'results-open': bodyVisible, 'initial-open': bodyVisible && !hasKeyword }">
    <div class="input-box" :class="{ hidden: bottomStore.hideControls }" v-show="visible || bodyVisible">
      <form class="search-input" @submit.prevent="submit">
        <button type="button" class="back" :class="{ visible: showPageBack || bodyVisible || searchValue }" @click="onBack">
          <i class="brt-icon brt-back-b"></i>
        </button>
        <div class="input-field">
          <i class="brt-icon brt-sousuo1 search-icon"></i>
          <input
            v-model.trim="searchValue"
            type="search"
            :placeholder="placeholder"
            @focus="showBody"
            @input="onInput"
          />
        </div>
        <button v-if="searchValue" type="button" class="clear" @click="clearSearch">
          <i class="brt-icon brt-guanbi"></i>
        </button>
        <button v-if="bodyVisible && hasKeyword" type="submit" class="submit">{{ i18n.global.t("map.search") }}</button>
      </form>
    </div>

    <transition name="fade-scale">
      <div v-if="bodyVisible" class="mask"></div>
    </transition>

    <transition name="fade-slide">
      <div v-show="bodyVisible" class="body fade-slide-bottom">
        <div class="search-panel">
          <div class="content">
            <div v-if="!hasKeyword" class="initial">
              <button type="button" class="collection-link" @click="router.push('/collection')">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 5a2 2 0 0 1 2-2h6l2 3h8a2 2 0 0 1 2 2v12H2z"/><path fill="white" d="m12 8 1.5 3 3.5.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4L7 11.5l3.5-.5z"/></svg>
                <span>{{ i18n.global.t('map.collection') }}</span>
                <i class="brt-icon brt-back-b" aria-hidden="true"></i>
              </button>
              <section v-if="historyRecords.length" class="history-card">
                <div class="initial-head">
                  <h3>{{ i18n.global.t('map.history') }}</h3>
                  <button v-if="historyRecords.length" type="button" @click="clearHistory">{{ i18n.global.t('map.clearHistory') }}</button>
                </div>
                <PoiRow v-for="item in historyRecords" :key="getPoiId(item)" :poi="item" :name="getPoiName(item)" :category="getCategoryName(item)" :end-label="i18n.global.t('map.setEnd')" @select="selectHistory(item)" @end="setDestination(item)" />
              </section>
            </div>

            <div v-else class="common-result" @scroll="onScroll">
              <div v-if="records.length" class="result-card">
                <PoiRow v-for="poi in records" :key="getPoiId(poi)" :poi="poi" :name="getPoiName(poi)" :category="getCategoryName(poi)" :end-label="i18n.global.t('map.setEnd')" @select="selectPoi(poi)" @end="setDestination(poi)" />
              </div>
              <PageError v-if="bodyVisible && loadMoreStatus === 'error'">{{ loadMoreText }}</PageError>
              <LoadMore v-else-if="loadMoreStatus !== 'error'" :status="loadMoreStatus" :text="loadMoreText" />
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, nextTick, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import PoiRow from "./PoiRow.vue";
import i18n from "@/i18n";
import { searchMapPois, searchHotPois } from "@/api";
import { useAppStore } from "@/pinia";
import { $map, mapReady } from "@/brtmap";
import { bottomStore } from "@/stores/bottomStore";
import components from "@/components";
import LoadMore from "@/components/load-more/Index.vue";

const props = defineProps({
  showPageBack: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(["back", "change", "body-visible"]);

const appStore = useAppStore();
const router = useRouter();
const showPageBack = computed(() => props.showPageBack);
const visible = ref(true);
const bodyVisible = ref(false);
const searchValue = ref("");
const records = ref([]);
const loading = ref(false);
const searchError = ref(false);
const total = ref(0);
const pageIndex = ref(0);
const pageTotal = ref(0);
const routeParams = ref({});
const historyRecords = ref([]);

const pageSize = 20;
const historyKey = `map-search-historys:${appStore.projectId}:${appStore.project.building.id}`;
const locale = computed(() => i18n.global.locale);
const isHotSearch = computed(() => routeParams.value.categoryId != null && routeParams.value.uniqueKey != null);
const hasKeyword = computed(() => Boolean(searchValue.value) || isHotSearch.value);
const placeholder = computed(() => i18n.global.t('home.searchPlaceholder'));
const loadMoreStatus = computed(() => {
  if (loading.value) return "loading";
  if (searchError.value) return "error";
  if (!hasKeyword.value) return "no-keyword";
  if (!records.value.length) return "no-data";
  if (records.value.length >= total.value) return "no-more";
  return "more";
});
const loadMoreText = computed(() => {
  const content = locale.value === "en"
    ? {
        "no-keyword": "Enter keywords to search",
        "no-more": "No more",
        "more": "Load more",
        "loading": "",
        "error": i18n.global.t('map.searchFailed'),
      }
    : {
        "no-keyword": "请输入关键词搜索",
        "no-more": "没有更多了",
        "more": "加载更多",
        "loading": "",
        "error": i18n.global.t('map.searchFailed'),
      };
  return content[loadMoreStatus.value];
});

let timer = null;
let requestId = 0;
let routeSearchText = "";
let activeSearchDetailSource = "";
let skipSearchDetailRestore = false;

const getPoiName = (poi) => locale.value === "en" ? poi.NAME_EN || poi.EN || poi.NAME : poi.NAME;
const getPoiId = (poi) => poi?.POI_ID || poi?.ID || `${poi?.NAME}-${poi?.FLOOR_ID}`;

const getCategoryName = (poi) => locale.value === "en" ? poi.CATEGORY_EN || poi.CATEGORY_NAME : poi.CATEGORY_NAME;

const setDestination = (poi) => {
  addHistory(poi);
  components.show('map-route-planning', { endPoi: poi, autoLocateStart: true });
};

const loadHistory = () => {
  try {
    historyRecords.value = JSON.parse(window.localStorage.getItem(historyKey) || "[]");
  } catch {
    historyRecords.value = [];
  }
};

const saveHistory = () => {
  window.localStorage.setItem(historyKey, JSON.stringify(historyRecords.value));
};

const addHistory = (poi) => {
  const id = getPoiId(poi);
  if (!id) return;
  const item = JSON.parse(JSON.stringify(poi));
  delete item.DISTANCE;
  historyRecords.value = [item, ...historyRecords.value.filter((record) => getPoiId(record) !== id)].slice(0, 10);
  saveHistory();
};

const clearHistory = () => {
  historyRecords.value = [];
  saveHistory();
};

const selectHistory = (poi) => {
  routeParams.value = {};
  searchValue.value = getPoiName(poi);
  selectPoi(poi, "history");
};

const resetResult = () => {
  requestId += 1;
  window.clearTimeout(timer);
  loading.value = false;
  searchError.value = false;
  records.value = [];
  total.value = 0;
  pageIndex.value = 0;
  pageTotal.value = 0;
};

const getQueryParams = () => {
  if (isHotSearch.value) {
    return {
      uniqueKey: Number(routeParams.value.uniqueKey),
      categoryId: Number(routeParams.value.categoryId),
      pageNo: pageIndex.value + 1,
      pageSize,
    };
  }
  const params = {
    allowNameEmpty: false,
    category3Ids: [],
    key: searchValue.value,
    pageNo: pageIndex.value,
    pageSize,
  };
  if (routeParams.value.regionName) params.topRegionName = routeParams.value.regionName;
  return params;
};

const query = async (isClear = false) => {
  window.clearTimeout(timer);
  if (isClear) resetResult();
  if (!hasKeyword.value || !appStore.projectId) return;
  if (isHotSearch.value && !appStore.project?.building?.id) return;

  const id = ++requestId;
  const hotSearch = isHotSearch.value;
  const params = getQueryParams();
  searchError.value = false;
  loading.value = true;
  timer = window.setTimeout(async () => {
    try {
      const res = hotSearch
        ? await searchHotPois(appStore.projectId, appStore.project.building.id, params)
        : await searchMapPois(appStore.projectId, params);
      if (requestId !== id) return;
      if (res?.code !== 0) throw new Error('Search request failed');

      const result = res?.result || {};
      const content = (hotSearch ? result.CONTENT : result.content) || [];
      total.value = (hotSearch ? result.TOTAL_NUM : result.elemTotal) || 0;
      pageTotal.value = (hotSearch ? result.PAGE_TOTAL : result.pageTotal) || 0;
      records.value = pageIndex.value === 0 ? content : records.value.concat(content);

    } catch {
      if (requestId === id) searchError.value = true;
    } finally {
      if (requestId === id) loading.value = false;
    }
  }, 200);
};

const showBody = () => {
  components.hide(["map-poi-detail", "map-poi-intro"]);
  bodyVisible.value = true;
};

const clearSearch = () => {
  routeParams.value = {};
  routeSearchText = "";
  if (activeSearchDetailSource) {
    skipSearchDetailRestore = true;
    components.hide("map-poi-detail");
    activeSearchDetailSource = "";
    searchValue.value = "";
    resetResult();
    return;
  }
  searchValue.value = "";
  resetResult();
};

const submit = () => {
  routeParams.value = {};
  routeSearchText = "";
  showBody();
  query(true);
};

const onInput = () => {
  routeParams.value = {};
  routeSearchText = "";
  components.hide(["map-poi-detail", "map-poi-intro"]);
  bodyVisible.value = true;
  if (!searchValue.value) {
    resetResult();
    return;
  }
  query(true);
};

const onScroll = (event) => {
  const el = event.target;
  if (loading.value || pageIndex.value + 1 >= pageTotal.value) return;
  if (el.scrollHeight - el.scrollTop <= el.clientHeight + 10) {
    pageIndex.value += 1;
    query();
  }
};

const getPoiLngLat = (poi, map) => {
  const x = Number(poi.LABEL_X);
  const y = Number(poi.LABEL_Y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return map?.mercatorToLngLat?.(x, y);
};

const restoreSearchResult = (event) => {
  activeSearchDetailSource = "";
  if (skipSearchDetailRestore) {
    skipSearchDetailRestore = false;
    return;
  }
  if (event?.detail?.source === "history") {
    searchValue.value = "";
    resetResult();
    showBody();
    return;
  }

  if (!hasKeyword.value) return;
  showBody();
};

const selectPoi = (poi, source = "result") => {
  bodyVisible.value = false;
  addHistory(poi);
  emit("change", poi);

  mapReady((map) => {
    const lngLat = getPoiLngLat(poi, map);
    if (!lngLat) return;
    activeSearchDetailSource = source;
    components.show("map-poi-detail", { ...poi, LNG: lngLat.lng, LAT: lngLat.lat, isDetail: true, fromSearch: true, searchSource: source });
  });
};

const onBack = () => {
  if (bodyVisible.value && hasKeyword.value) {
    clearSearch();
    return;
  }
  if (bodyVisible.value) {
    bodyVisible.value = false;
    return;
  }
  if (activeSearchDetailSource) {
    components.hide("map-poi-detail");
    return;
  }
  emit("back");
};

watch(bodyVisible, (value) => {
  window.dispatchEvent(new CustomEvent("map-search.visible", { detail: value }));
  if (value) $map?.setVisibilityMode?.("always");
  else {
    $map?.setVisibilityMode?.("auto");
  }
  emit("body-visible", value);
});



loadHistory();
window.addEventListener("map-poi-detail.close-from-search", restoreSearchResult);

onUnmounted(() => {
  window.clearTimeout(timer);
  window.removeEventListener("map-poi-detail.close-from-search", restoreSearchResult);
});

defineExpose({
  placement: "top",
  get visible() {
    return visible.value;
  },
  show() {
    visible.value = true;
  },
  hide() {
    visible.value = false;
    bodyVisible.value = false;
    searchValue.value = "";
    resetResult();
  },
  suspend() {
    visible.value = false;
    bodyVisible.value = false;
  },
  reset() {
    visible.value = true;
    bodyVisible.value = false;
    searchValue.value = "";
    routeParams.value = {};
    routeSearchText = "";
    activeSearchDetailSource = "";
    skipSearchDetailRestore = false;
    requestId += 1;
    loading.value = false;
    window.clearTimeout(timer);
    resetResult();
  },
  bodyShow() {
    bodyVisible.value = true;
  },
  bodyHide() {
    bodyVisible.value = false;
  },
  query(options = {}) {
    const previousParams = routeParams.value;
    routeParams.value = options;
    const searchText = options.searchText
      ? decodeURIComponent(Array.isArray(options.searchText) ? options.searchText[0] : options.searchText).trim()
      : "";
    if (!searchText) routeSearchText = "";
    if (searchText && searchText === routeSearchText
      && options.categoryId === previousParams.categoryId
      && options.uniqueKey === previousParams.uniqueKey) return;
    if (options.searchVisible) showBody();
    if (searchText || isHotSearch.value) {
      routeSearchText = searchText;
      searchValue.value = searchText;
      bodyVisible.value = true;
      nextTick(() => query(true));
    }
  },
  getSearchValue() {
    return searchValue.value;
  },
});
</script>

<style scoped lang="less">
.brtcc-map-search {
  position: absolute;
  inset: 0;
  z-index: 9999;
  pointer-events: none;

  > .input-box {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 25;
    padding: var(--map-search-input-top);
    pointer-events: auto;
    opacity: 1;
    transform: translateY(0);
    transition: transform 0.18s ease;

    &.hidden {
      pointer-events: none;
      transform: translateY(-80px);
    }
  }

  &.results-open {
    --map-search-content-gap: 10px;
    --map-search-content-top: calc(var(--map-search-input-top) + var(--map-search-input-height) + var(--map-search-content-gap));
    --map-control-radius: 18px;
  }

  &.initial-open {
    --map-search-content-gap: 6px;
  }

  > .mask {
    position: absolute;
    inset: 0;
    z-index: 20;
    pointer-events: auto;

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--home-background);
    }
  }

  > .body {
    position: absolute;
    left: 0;
    right: 0;
    top: var(--map-search-content-top);
    bottom: 0;
    z-index: 20;
    pointer-events: none;
  }

  .search-panel {
    height: 100%;
    display: flex;
    flex-direction: column;
    pointer-events: auto;

    > .content {
      flex: 1;
      min-height: 0;
      pointer-events: auto;
    }
  }
}

.search-input {
  position: relative;
  height: var(--map-search-input-height);
  display: flex;
  align-items: center;
  border-radius: var(--map-control-radius);
  background: var(--map-control-bg);
  box-shadow: var(--map-control-shadow);
  color: #333333;
  overflow: hidden;
  font-size: 15px;
  line-height: 20px;
  text-align: left;
  touch-action: manipulation;

  .back,
  .clear,
  .submit {
    height: 100%;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: #333333;
    font: inherit;
  }

  .submit {
    position: relative;
    padding: 0 12px;
    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 13px;
      bottom: 13px;
      border-left: 1px solid #eeeeee;
    }
  }

  .back {
    position: relative;
    width: 0;
    visibility: hidden;
    transition: width 0.15s linear;

    &.visible {
      width: 40px;
      visibility: visible;
    }

    &::after {
      content: "";
      position: absolute;
      right: 0;
      top: 13px;
      bottom: 13px;
      width: 1px;
      background-color: rgba(153, 153, 153, 0.1);
    }

    > .brt-icon {
      font-size: 16px;
    }
  }

  .clear {
    width: 40px;
  }

  .clear > .brt-icon {
    font-size: 18px;
    color: #999999;
  }

  .input-field {
    flex: 1;
    min-width: 0;
    height: 100%;
    position: relative;
  }

  .search-icon {
    position: absolute;
    left: 12px;
    top: 48%;
    font-size: 14px;
    color: #666666;
    transform: translateY(-50%);
    pointer-events: none;
  }

  input {
    width: 100%;
    height: 100%;
    padding: 0 12px 0 36px;
    border: 0;
    outline: 0;
    background: transparent;
    color: #333333;
    font: inherit;
    line-height: inherit;

    &::-webkit-search-cancel-button {
      display: none;
    }
  }
}

.initial {
  height: 100%;
  padding: 0 var(--map-search-input-top) 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.history-card,
.collection-link {
  border-radius: 18px;
  background: #ffffff;
  box-shadow: var(--map-control-shadow);
  margin-bottom: 8px;
}


.collection-link {
  width: 100%;
  min-height: 45px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  color: #666666;
  font: inherit;
  text-align: left;
  svg { width: 16px; height: 18px; color: #ffbf18; }
  span { flex: 1; }
  i { font-size: 12px; color: #aaaaaa; transform: rotate(180deg); }
}

.history-card {
  padding: 0 12px;
  .initial-head {
    display: flex;
    align-items: center;
    min-height: 46px;
    h3 { flex: 1; font-size: 14px; font-weight: 400; color: #333333; }
    button { border: 0; background: transparent; color: #999999; font-size: 12px; }
  }
}

.initial-state {
  padding: 24px 0;
  text-align: center;
  font-size: 13px;
  color: #999999;
}

.common-result {
  height: 100%;
  padding: 0 var(--map-search-input-top) 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
  --brt-text-color-a2: #999999;
}

.result-card {
  padding: 0 12px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: var(--map-control-shadow);
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: opacity 0.2s ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>

