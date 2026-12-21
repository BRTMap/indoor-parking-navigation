//
export const routes = [
  //
  {
    path: "/",
    redirect: "/find-car",
  },
  {
    path: "/empty-parking-nav",
    name: "empty-parking-nav",
    meta: { titleKey: "emptyParking.title" },
    component: () => import("@/views/empty-parking-nav/Index.vue"),
  },
  {
    path: "/empty-parking-nav/nearby",
    meta: { titleKey: "emptyParking.nearbyTitle" },
    props: { mode: "nearby" },
    component: () => import("@/views/empty-parking-nav/ParkingList.vue"),
  },
  {
    path: "/empty-parking-nav/facility",
    meta: { titleKey: "emptyParking.facilityTitle" },
    props: { mode: "facility" },
    component: () => import("@/views/empty-parking-nav/ParkingList.vue"),
  },
  // Map
  {
    path: "/map",
    component: () => import("@/views/map/Index.vue"),
  },

  // Find Car
  {
    path: "/find-car",
    component: () => import("@/views/find-car/Index.vue"),
  },
  {
    path: "/collection",
    component: () => import("@/views/collection/Index.vue"),
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/find-car",
  },
];
