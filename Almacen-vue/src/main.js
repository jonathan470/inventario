// src/main.js
import { createApp } from 'vue';
import App from './App.vue';
import router from './router.js';   // ✅ ahora apunta a router.js
import './style.css';

const app = createApp(App);
app.use(router);
app.mount('#app');
