<template>
  <div class="dashboard">
    <h2 class="title">Dashboard</h2>
    <p class="subtitle">Resumen general de artículos y ventas</p>

    <!-- Cards de resumen -->
    <div class="cards-container">
      <div class="card card-success">
        <h3>Artículo con más stock</h3>
        <p class="card-main">
          {{ maxStockArticulo?.nombre_articulo || "N/A" }}
        </p>
        <p class="card-detail">{{ maxStockArticulo?.stock || 0 }} unidades</p>
      </div>

      <div class="card card-warning">
        <h3>Artículo por agotarse</h3>
        <p class="card-main">
          {{ minStockArticulo?.nombre_articulo || "N/A" }}
        </p>
        <p class="card-detail">{{ minStockArticulo?.stock || 0 }} unidades</p>
      </div>

      <div class="card card-info">
        <h3>Total Ventas</h3>
        <p class="card-main">${{ totalVentas.toFixed(2) }}</p>
      </div>
    </div>

    <!-- Tabla de inventario -->
    <div class="table-section">
      <h3>Inventario de artículos</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th>Artículo</th>
            <th>Cantidad</th>
            <th>Precio</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="articulo in articulos" :key="articulo.id_articulo">
            <td>{{ articulo.nombre_articulo }}</td>
            <td>{{ articulo.stock }}</td>
            <td>${{ articulo.precio }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { api } from "../services/api.js";
import { endpoints } from "../services/endpoints.js";

const articulos = ref([]);
const ventas = ref([]);

const maxStockArticulo = computed(() => {
  if (articulos.value.length === 0) return {};
  return articulos.value.reduce((max, a) => (a.stock > max.stock ? a : max));
});

const minStockArticulo = computed(() => {
  if (articulos.value.length === 0) return {};
  return articulos.value.reduce((min, a) => (a.stock < min.stock ? a : min));
});

const totalVentas = computed(() => {
  return ventas.value.reduce((sum, v) => sum + v.total, 0);
});

const loadData = async () => {
  try {
    articulos.value = await api.get(endpoints.articulos.list);
    ventas.value = await api.get(endpoints.ventas.list);
  } catch (err) {
    console.error("Error cargando datos:", err);
  }
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #ffeba7;
  margin: 0;
}

.subtitle {
  color: #b0b0b0;
  margin: 0;
  font-size: 14px;
}

.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.card {
  padding: 24px;
  border-radius: 12px;
  border: 2px solid;
  background: rgba(255, 235, 167, 0.05);
}

.card h3 {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.8;
}

.card-main {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  color: #f5f5f5;
}

.card-detail {
  margin: 0;
  font-size: 13px;
  opacity: 0.7;
}

.card-success {
  border-color: #4caf50;
  color: #4caf50;
}

.card-warning {
  border-color: #ff9800;
  color: #ff9800;
}

.card-info {
  border-color: #2196f3;
  color: #2196f3;
}

.table-section {
  background: rgba(255, 235, 167, 0.03);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid #3a3b49;
}

.table-section h3 {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: #ffeba7;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  border-bottom: 2px solid #3a3b49;
}

.data-table th {
  padding: 12px;
  text-align: left;
  font-weight: 600;
  font-size: 13px;
  color: #ffeba7;
  text-transform: uppercase;
}

.data-table td {
  padding: 12px;
  border-bottom: 1px solid #3a3b49;
  font-size: 14px;
  color: #e0e0e0;
}

.data-table tbody tr:hover {
  background: rgba(255, 235, 167, 0.05);
}
</style>
