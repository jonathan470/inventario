import { createRouter, createWebHistory } from 'vue-router';
import Login from './components/login.vue';
import Principal from './components/principal.vue';
import Dashboard from './components/dashboard.vue';
import Articulos from './components/articulos.vue';
import Ventas from './components/ventas.vue';

const routes = [
  { path: '/login', component: Login },
  {
    path: '/principal',
    component: Principal,
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'articulos', component: Articulos },
      { path: 'ventas', component: Ventas },
    ]
  },
  { path: '/', redirect: '/login' }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
