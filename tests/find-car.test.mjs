import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createDemoCarSearch } from "../src/views/find-car/demoCars.js";

const { all } = JSON.parse(await readFile(new URL("../public/local-data/places.json", import.meta.url), "utf8"));
const spaces = all
  .filter(poi => ["110601", "110602", "110604", "110606"].includes(poi.CATEGORY_ID))
  .map(poi => ({ spaceNo: poi.NAME, poi }));

test("空输入和未填满的车牌返回五条不重复的带地图车位的结果", () => {
  const search = createDemoCarSearch();
  for (const prefix of ["", "渝", "苏N4L", "粤Z1234", "沪99999"]) {
    const results = search(prefix, spaces);
    assert.equal(results.length, 5);
    assert.equal(new Set(results.map(item => item.plateNo)).size, 5);
    assert.equal(new Set(results.map(item => item.poi.POI_ID)).size, 5);
    for (const { plateNo, poi, spaceNo } of results) {
      assert.ok(plateNo.startsWith(prefix));
      assert.equal(plateNo.length, 7);
      assert.equal(poi.NAME, spaceNo);
      assert.ok(all.includes(poi));
      assert.ok(poi.FLOOR_ID && Number.isFinite(poi.LABEL_X) && Number.isFinite(poi.LABEL_Y));
    }
  }
});

test("完整普通车牌和新能源车牌保留原号牌、停车时间和车位", () => {
  const search = createDemoCarSearch();
  const [candidate] = search("苏N4L", spaces);
  assert.deepEqual(search(candidate.plateNo, spaces), [candidate]);
  for (const plate of ["渝G2P210", "渝JD54347"]) {
    const cars = search(plate, spaces);
    assert.equal(cars.length, 1);
    assert.equal(cars[0].plateNo, plate);
    assert.ok(cars[0].parkingTime < Date.now());
    assert.deepEqual(search(plate, spaces), cars);
  }
});

test("无可用地图坐标时不生成虚构车位", () => {
  const search = createDemoCarSearch();
  assert.deepEqual(search("粤", []), []);
  assert.deepEqual(search("渝G2P210", [{ spaceNo: "A", poi: { POI_ID: "A", FLOOR_ID: "B2" } }]), []);
});
