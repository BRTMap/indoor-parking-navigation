import Config from "@/config";

export function getParkingUserId() {
  if (Config.userId) return Config.userId;
  const key = "empty-parking-user-id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = globalThis.crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}
