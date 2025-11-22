<template>
  <div class="app">
    <!-- Aquí se renderizan las vistas según el router -->
    <router-view />
  </div>
</template>

<script setup>
</script>

<style>
/* Estilos globales para toda la aplicación */
body {
  margin: 0;
  font-family: 'Segoe UI', sans-serif;
  background-color: #f9f9f9;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
