<template>
  <div class="dashboard-wrapper">
    <h2 class="title">Dashboard</h2>
    <p class="subtitle">Resumen general de artículos y ventas</p>

    <!-- Indicadores principales -->
    <div class="stats">
      <div class="stat-card highlight">
        <h3>Artículo con más stock</h3>
        <p>{{ articuloMasStock?.nombre || 'N/A' }}</p>
        <span>{{ articuloMasStock?.cantidad || 0 }} unidades</span>
      </div>

      <div class="stat-card warning">
        <h3>Artículo por agotarse</h3>
        <p>{{ articuloMenosStock?.nombre || 'N/A' }}</p>
        <span>{{ articuloMenosStock?.cantidad || 0 }} unidades</span>
      </div>

      <div class="stat-card">
        <h3>Total Ventas</h3>
        <p>${{ totalVentas }}</p>
      </div>
    </div>

    <!-- Tabla de artículos -->
    <div class="table-container">
      <h3>Inventario de artículos</h3>
      <table>
        <thead>
          <tr>
            <th>Artículo</th>
            <th>Cantidad</th>
            <th>Precio</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="art in articulos" :key="art.id">
            <td>{{ art.nombre }}</td>
            <td>{{ art.cantidad }}</td>
            <td>${{ art.precio }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Información adicional -->
    <div class="extra-info">
      <h3>Información adicional</h3>
      <p>Aquí puedes agregar métricas como ventas por mes, artículos más vendidos, etc.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

// Datos de ejemplo (luego vendrán de tu backend)
const articulos = ref([
  { id: 1, nombre: 'Caja grande', cantidad: 120, precio: 50 },
  { id: 2, nombre: 'Caja pequeña', cantidad: 15, precio: 20 },
  { id: 3, nombre: 'Palet', cantidad: 60, precio: 100 },
]);

const totalVentas = ref(25000);

// Computados para indicadores
const articuloMasStock = computed(() =>
  articulos.value.reduce((max, art) => (art.cantidad > max.cantidad ? art : max), articulos.value[0])
);

const articuloMenosStock = computed(() =>
  articulos.value.reduce((min, art) => (art.cantidad < min.cantidad ? art : min), articulos.value[0])
);
</script>

<style scoped>
.dashboard-wrapper {
  background: #1f2029;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.25);
  color: #f5f5f5;
}

.title {
  font-size: 26px;
  font-weight: 700;
  color: #ffeba7;
  margin-bottom: 8px;
}

.subtitle {
  color: #cfcfcf;
  margin-bottom: 24px;
}

/* Indicadores */
.stats {
  display: flex;
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  flex: 1;
  background: #2a2b38;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.25);
}

.stat-card h3 {
  margin: 0 0 10px;
  font-size: 16px;
  color: #ffeba7;
}

.stat-card p {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.stat-card span {
  display: block;
  margin-top: 6px;
  font-size: 13px;
  color: #cfcfcf;
}

.stat-card.highlight {
  border: 2px solid #4caf50; /* verde para más stock */
}

.stat-card.warning {
  border: 2px solid #f44336; /* rojo para menos stock */
}

/* Tabla */
.table-container {
  margin-bottom: 32px;
}

.table-container h3 {
  margin-bottom: 12px;
  color: #ffeba7;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: #2a2b38;
  border-radius: 10px;
  overflow: hidden;
}

th, td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #3a3b49;
}

th {
  color: #ffeba7;
  font-weight: 600;
}

td {
  color: #e0e0e0;
}

/* Extra info */
.extra-info {
  background: #2a2b38;
  padding: 20px;
  border-radius: 10px;
  color: #cfcfcf;
}
</style>
