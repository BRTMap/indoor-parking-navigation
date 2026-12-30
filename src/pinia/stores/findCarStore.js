import { ref } from "vue";
import { defineStore } from "pinia";
import { useAppStore } from "./appStore";

const readHistory = (historyKey) => {
  try {
    const value = JSON.parse(globalThis.localStorage.getItem(historyKey) || "{}");
    return {
      plate: Array.isArray(value.plate) ? value.plate : [],
      space: Array.isArray(value.space) ? value.space : [],
    };
  } catch {
    return { plate: [], space: [] };
  }
};

export const useFindCarStore = defineStore("find-car", () => {
  const app = useAppStore();
  const historyKey = `find-car-search-history:${app.projectId}:${app.project.building.id}`;
  const history = ref(readHistory(historyKey));

  const persist = () => {
    globalThis.localStorage.setItem(historyKey, JSON.stringify(history.value));
  };

  const addHistory = (type, keyword) => {
    if (!history.value[type] || !keyword) return;
    history.value[type] = [keyword, ...history.value[type].filter((item) => item !== keyword)].slice(0, 6);
    persist();
  };

  const clearHistory = (type) => {
    if (!history.value[type]) return;
    history.value[type] = [];
    persist();
  };

  return { history, addHistory, clearHistory };
});
