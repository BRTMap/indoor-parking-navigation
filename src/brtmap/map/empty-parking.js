import { computed, ref, watch } from "vue";
import { checkMapParkingSpace, getParkingSpaces, recommendNearbyIdleParkingSpace } from "@/api";
import { $locatePoint } from "@/brtmap/location";
import { useAppStore } from "@/pinia";
import i18n from "@/i18n";
import { getParkingUserId } from "./parking-user";

const t = (key) => i18n.global.t(`mapParking.${key}`);

function readResult(response, errorKey) {
  if (response?.code !== 0 || response.result == null) {
    throw new Error(response?.message || response?.msg || t(errorKey));
  }
  return response.result;
}

export function useMapEmptyParking({ active, map, target }) {
  const app = useAppStore();
  const productId = computed(() => app.project?.functions?.find((item) => item.code === "find-car")?.id);
  const enabled = ref(true);
  const spaces = ref([]);
  const floorId = ref("");
  const loading = ref(false);
  const statusNotice = ref("");
  const recommendationNotice = ref("");
  const recommendation = ref(null);
  watch(recommendationNotice, (notice, _, onCleanup) => {
    if (!notice) return;
    const timer = globalThis.setTimeout(() => { recommendationNotice.value = ""; }, 4500);
    onCleanup(() => globalThis.clearTimeout(timer));
  }, { flush: "sync" });

  watch([active, enabled, map, productId], ([isActive, isEnabled, instance, id], _, onCleanup) => {
    if (!isActive || !isEnabled || !instance || !id) return;

    let current = true;
    let timer;
    const onFloorChanged = (floor) => {
      floorId.value = floor?.floorID || instance.getCurrentFloorInfo?.()?.floorID || "";
    };
    instance.on("floorChanged", onFloorChanged);
    onFloorChanged();

    onCleanup(() => {
      current = false;
      globalThis.clearTimeout(timer);
      instance.off("floorChanged", onFloorChanged);
      if (spaces.value.length) instance.setFillStyle?.(null);
      spaces.value = [];
      floorId.value = "";
      loading.value = false;
      statusNotice.value = "";
    });

    async function refresh() {
      try {
        const data = readResult(await getParkingSpaces(id), "loadError");
        if (!current) return;
        if (!Array.isArray(data)) throw new Error(t("loadError"));
        spaces.value = data;
        statusNotice.value = "";
        onFloorChanged();
        const poiIds = Object.fromEntries(data.filter((item) => item.poi?.POI_ID).map((item) => [
          item.poi.POI_ID,
          { fillColor: item.status === "IDLE" ? "#3ce3b8" : "#f9b2b2" },
        ]));
        instance.setFillStyle?.(data.length ? { poiIds } : null);
      } catch (error) {
        if (current) statusNotice.value = error?.message || t("loadError");
      } finally {
        if (current) {
          loading.value = false;
          timer = globalThis.setTimeout(refresh, 5 * 60 * 1000);
        }
      }
    }

    loading.value = true;
    refresh();
  }, { flush: "sync" });

  watch([active, enabled, productId, target], ([isActive, isEnabled, id, poi], _, onCleanup) => {
    if (!isActive || !isEnabled || !id || !poi?.POI_ID) return;

    let current = true;
    let timer;
    let offered = false;
    const schedule = () => { timer = globalThis.setTimeout(check, 5000); };
    onCleanup(() => {
      current = false;
      globalThis.clearTimeout(timer);
      recommendation.value = null;
      recommendationNotice.value = "";
    });

    async function check() {
      let errorKey = "checkError";
      try {
        const occupied = readResult(await checkMapParkingSpace(id, poi.POI_ID), errorKey);
        if (!current) return;
        if (!Array.isArray(occupied)) throw new Error(t(errorKey));
        if (!occupied.length) {
          offered = false;
          return;
        }
        if (offered || recommendation.value) return;
        const point = $locatePoint;
        if (point?.x == null || point?.y == null || (point.beaconRealFloor ?? point.floor) == null) return;
        errorKey = "recommendError";
        const response = await recommendNearbyIdleParkingSpace(id, getParkingUserId(), point);
        if (!current) return;
        const next = readResult(response, errorKey)?.poi;
        if (next?.POI_ID && next.POI_ID !== poi.POI_ID) {
          recommendationNotice.value = "";
          offered = true;
          recommendation.value = next;
        }
      } catch (error) {
        if (current) {
          recommendationNotice.value = error?.message || t(errorKey);
        }
      } finally {
        if (current) schedule();
      }
    }

    schedule();
  }, { flush: "sync" });

  return { enabled, spaces, floorId, loading, statusNotice, recommendationNotice, recommendation };
}
