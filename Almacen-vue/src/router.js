import { createRouter, createWebHistory } from "vue-router";
import { getCurrentUser } from "./services/api.js";
import Login from "./components/login.vue";
import Principal from "./components/principal.vue";
import Dashboard from "./components/dashboard.vue";
import Articulos from "./components/articulos.vue";
import Ventas from "./components/ventas.vue";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: { requiresGuest: true },
  },
  {
    path: "/principal",
    component: Principal,
    meta: { requiresAuth: true },
    children: [
      {
        path: "dashboard",
        name: "Dashboard",
        component: Dashboard,
      },
      {
        path: "articulos",
        name: "Articulos",
        component: Articulos,
      },
      {
        path: "ventas",
        name: "Ventas",
        component: Ventas,
      },
    ],
  },
  {
    path: "/",
    redirect: "/login",
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/login",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const user = getCurrentUser();
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
  const requiresGuest = to.matched.some((record) => record.meta.requiresGuest);

  if (requiresAuth && !user) {
    next("/login");
  } else if (requiresGuest && user) {
    next("/principal/dashboard");
  } else {
    next();
  }
});

export default router;
