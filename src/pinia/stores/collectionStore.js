import { ref } from "vue";
import { defineStore } from "pinia";
import { useAppStore } from "./appStore";

const getPoiId = (poi) => poi?.POI_ID || poi?.ID || poi?.poiId || "";

const readRecords = (storageKey) => {
  try {
    const records = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
};

export const useCollectionStore = defineStore("collection", () => {
  const storageKey = `poi-collect-list:${useAppStore().project.building.id}`;
  const records = ref(readRecords(storageKey));

  const persist = () => {
    window.localStorage.setItem(storageKey, JSON.stringify(records.value));
  };

  const has = (poiOrId) => {
    const id = typeof poiOrId === "object" ? getPoiId(poiOrId) : poiOrId;
    return Boolean(id && records.value.some((poi) => getPoiId(poi) === id));
  };

  const add = (poi) => {
    const id = getPoiId(poi);
    if (!id || has(id)) return false;
    records.value.push(JSON.parse(JSON.stringify(poi)));
    persist();
    return true;
  };

  const remove = (poiIds = []) => {
    const ids = new Set(Array.isArray(poiIds) ? poiIds : [poiIds]);
    records.value = records.value.filter((poi) => !ids.has(getPoiId(poi)));
    persist();
  };

  const toggle = (poi) => {
    const id = getPoiId(poi);
    if (!id) return false;
    if (has(id)) {
      remove(id);
      return false;
    }
    add(poi);
    return true;
  };

  const clear = () => {
    records.value = [];
    persist();
  };

  return {
    records,
    has,
    add,
    remove,
    toggle,
    clear,
  };
});
