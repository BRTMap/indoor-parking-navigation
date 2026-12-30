import request from "@/api/request";
import { searchMapPois } from "./map";

// 车位编号来自地图，不能用它推断实时占用状态。
export async function getMapParkingSpaces(projectId, keyword) {
  const response = await searchMapPois(projectId, {
    key: keyword, category3Ids: ["110601", "110602", "110604", "110606"], pageNo: 0, pageSize: 1000,
  });
  return response.result.content.map(poi => ({ spaceNo: poi.NAME, poi }));
}

export function getParkingSpaces(productId = "") {
  if (!productId) return Promise.resolve(null);
  return request(`/find-car/atom/products/${productId}/spaces?floorId=&status=`);
}

export function getParkedCars(productId = "", plateNo = "") {
  if (!productId || !plateNo) return Promise.resolve(null);
  return request(`/find-car/atom/products/${productId}/cars?plateNo=${encodeURIComponent(plateNo)}`);
}

export function getParkingFacilities(productId = "") {
  if (!productId) return Promise.resolve(null);
  return request(`/find-car/atom/products/${productId}/facilities-spaces`);
}

export function getNearbyParkingSpaces(productId = "", params = {}) {
  if (!productId) return Promise.resolve(null);
  const { x = "", y = "", floor = "", pageSize = 60 } = params;
  return request(`/find-car/atom/products/${productId}/spaces:findNearbyIdleSpaces?calcMethod=STRAIGHT_LINE&floor=${floor}&pageSize=${pageSize}&x=${x}&y=${y}`);
}

export function recommendIdleSpaceNearbyFacility(productId = "", params = {}) {
  if (!productId || !params.poiId) return Promise.resolve(null);
  return request.post(`/find-car/atom/products/${productId}/spaces:recommendIdleSpaceNearbyFacility?userId=${params.userId || ""}&poiId=${params.poiId}`, {
    calcMethod: "ROUTE_VEHICLE",
    ...params,
  });
}

export function checkMapParkingSpace(productId, poiId) {
  return request(`/find-car/atom/products/${productId}/spaces/-/pois`, {
    params: { poiId, status: "OCCUPIED" },
  });
}

export function recommendNearbyIdleParkingSpace(productId, userId, point) {
  return request.post(`/find-car/atom/products/${productId}/spaces:recommendNearbyIdleSpace`, {
    calcMethod: "ROUTE_VEHICLE",
    x: point.x,
    y: point.y,
    floor: point.beaconRealFloor ?? point.floor,
  }, { params: { userId } });
}
