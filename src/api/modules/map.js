import Config from "@/config";
import request from "@/api/request";

const isAbsoluteURL = (url = "") => /^(https?:)?\/\//.test(url);

export function searchMapPois(projectId = "", params = {}) {
  return request.post(`/map-nav/es/projects/${projectId}/pois:search`, params);
}

export function searchHotPois(projectId = "", buildingId = "", params = {}) {
  return request.post(`/map-poi/${projectId}/${buildingId}/public/hot/search/poi`, params);
}

export function getPoiDetail(projectId = "", buildingId = "", poiId = "") {
  if (!projectId || !buildingId || !poiId) return Promise.resolve(null);
  return request(`/map-poi/${projectId}/${buildingId}/search/poi/${poiId}`);
}

export function getMapModels(buildingId = "", updateTime = Date.now()) {
  if (!buildingId) return Promise.resolve([]);

  const fileURL = Config.filesURL;
  const environment = window.location.hostname.includes("b-test") ? "t" : "p";
  const timestamp = updateTime ?? Date.now();
  const url = `${fileURL}/resource/editor/${encodeURIComponent(buildingId)}/model/${environment}/map-models.json?t=${timestamp}`;

  return request(url).then((response) => (response?.records || []).map((item) => ({
    ...item,
    buildingID: item.buildingID || buildingId,
    model_url: item.model_url && !isAbsoluteURL(item.model_url)
      ? `${fileURL}/${item.model_url.replace(/^\/+/, "")}`
      : item.model_url,
  })));
}

export function getMapStickers(buildingId = "", updateTime = Date.now()) {
  if (!buildingId) return Promise.resolve([]);

  const fileURL = Config.filesURL;
  const environment = window.location.hostname.includes("b-test") ? "t" : "p";
  const timestamp = updateTime ?? Date.now();
  const root = `${fileURL}/resource/editor/${encodeURIComponent(buildingId)}/st/${environment}`;

  return request(`${root}/map-stickers.json?t=${timestamp}`).then((response) => (response?.datas || []).map((item) => ({
    ...item,
    buildingID: item.buildingID || buildingId,
    extendStr: typeof item.extendStr === "string" ? JSON.parse(item.extendStr) : item.extendStr,
    image: item.image && !isAbsoluteURL(item.image)
      ? `${root}/${item.image.replace(/^\/+/, "")}`
      : item.image,
  })));
}
