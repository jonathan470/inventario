<template>
  <div class="ventas">
    <h2 class="title">Ventas</h2>

    <!-- Tabla de ventas -->
    <div class="table-section">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID Venta</th>
            <th>Usuario</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Método de Pago</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="venta in ventas" :key="venta.id_venta">
            <td>#{{ venta.id_venta }}</td>
            <td>Usuario {{ venta.id_usuario }}</td>
            <td>{{ formatDate(venta.fecha_venta) }}</td>
            <td>${{ venta.total.toFixed(2) }}</td>
            <td>
              <span class="badge" :class="`badge-${venta.metodo_pago}`">
                {{ venta.metodo_pago }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { api } from "../services/api.js";
import { endpoints } from "../services/endpoints.js";

const ventas = ref([]);

const loadVentas = async () => {
  try {
    ventas.value = await api.get(endpoints.ventas.list);
  } catch (err) {
    console.error("Error cargando ventas:", err);
  }
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

onMounted(() => {
  loadVentas();
});
</script>

<style scoped>
.ventas {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #ffeba7;
  margin: 0;
}

.table-section {
  background: rgba(255, 235, 167, 0.03);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid #3a3b49;
  overflow-x: auto;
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

.badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.badge-efectivo {
  background: #4caf50;
  color: white;
}

.badge-tarjeta {
  background: #2196f3;
  color: white;
}

.badge-transferencia {
  background: #ff9800;
  color: white;
}

.badge-otro {
  background: #9c27b0;
  color: white;
}
</style>
