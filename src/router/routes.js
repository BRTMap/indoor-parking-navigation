//
export const routes = [
  //
  {
    path: "/",
    redirect: "/find-car",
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
