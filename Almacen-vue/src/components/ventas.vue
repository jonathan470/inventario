<template>
  <div class="ventas-wrapper">
    <h2 class="title">Gestión de Ventas</h2>
    <p class="subtitle">Registra nuevas ventas y consulta el historial</p>

    <!-- Botón para mostrar formulario -->
    <button class="btn-primary" @click="toggleForm">
      {{ showForm ? 'Cerrar Formulario' : 'Nueva Venta' }}
    </button>

    <!-- Formulario de nueva venta -->
    <div v-if="showForm" class="form-container">
      <form @submit.prevent="handleSubmit" class="form">
        <!-- Selección de artículos -->
        <div class="field">
          <label>Seleccionar artículos</label>
          <select v-model="selectedArticulos" multiple>
            <option v-for="art in articulosDisponibles" :key="art.id" :value="art">
              {{ art.nombre }} - ${{ art.precio }} (Stock: {{ art.stock }})
            </option>
          </select>
        </div>

        <!-- Método de pago -->
        <div class="field">
          <label>Método de pago</label>
          <select v-model="metodoPago" required>
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="transferencia">Transferencia</option>
            <option value="otro">Otro</option>
          </select>
        </div>

        <!-- Total calculado -->
        <div class="field total">
          <label>Total de la venta:</label>
          <span>${{ totalVenta }}</span>
        </div>

        <button type="submit" class="btn-primary">Agregar Venta</button>
      </form>
    </div>

    <!-- Lista de ventas -->
    <div class="table-container">
      <h3>Historial de Ventas</h3>
      <table>
        <thead>
          <tr>
            <th>ID Venta</th>
            <th>Artículos</th>
            <th>Total</th>
            <th>Método de Pago</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="venta in ventas" :key="venta.id">
            <td>{{ venta.id }}</td>
            <td>
              <ul>
                <li v-for="det in venta.detalles" :key="det.id">
                  {{ det.nombre }} (x{{ det.cantidad }}) - ${{ det.precio }}
                </li>
              </ul>
            </td>
            <td>${{ venta.total }}</td>
            <td>{{ venta.metodo_pago }}</td>
            <td>{{ venta.fecha }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../services/api.js';
import { endpoints } from '../services/endpoints.js';

const ventas = ref([]);
const articulos = ref([]);
const showForm = ref(false);
const selectedArticulos = ref([]);
const metodoPago = ref('efectivo');

// Cargar artículos y ventas al montar
onMounted(async () => {
  await fetchArticulos();
  await fetchVentas();
});

const fetchArticulos = async () => {
  try {
    const { data } = await api.get(endpoints.articulos.list);
    articulos.value = data;
  } catch (err) {
    console.error('Error al cargar artículos', err);
  }
};

const fetchVentas = async () => {
  try {
    const { data } = await api.get(endpoints.ventas.list);
    ventas.value = data;
  } catch (err) {
    console.error('Error al cargar ventas', err);
  }
};

// Filtrar artículos disponibles (stock > 0)
const articulosDisponibles = computed(() =>
  articulos.value.filter((art) => art.stock > 0)
);

// Calcular total de la venta
const totalVenta = computed(() =>
  selectedArticulos.value.reduce((sum, art) => sum + art.precio, 0)
);

const toggleForm = () => {
  showForm.value = !showForm.value;
  if (!showForm.value) resetForm();
};

const handleSubmit = async () => {
  try {
    // Crear venta
    const nuevaVenta = {
      total: totalVenta.value,
      metodo_pago: metodoPago.value,
      fecha: new Date().toISOString(),
    };

    const { data: ventaGuardada } = await api.post(endpoints.ventas.create, nuevaVenta);

    // Guardar detalles de venta
    for (const art of selectedArticulos.value) {
      const detalle = {
        venta_id: ventaGuardada.id,
        articulo_id: art.id,
        cantidad: 1, // aquí puedes permitir elegir cantidad
        precio: art.precio,
        nombre: art.nombre,
      };
      await api.post(endpoints.detallesVentas.create, detalle);
    }

    await fetchVentas();
    resetForm();
    showForm.value = false;
  } catch (err) {
    console.error('Error al guardar venta', err);
  }
};

const resetForm = () => {
  selectedArticulos.value = [];
  metodoPago.value = 'efectivo';
};
</script>

<style scoped>
.ventas-wrapper {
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

.btn-primary {
  background: #ffeba7;
  color: #2a2b38;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 20px;
}
.btn-primary:hover { background: #efd987; }

.form-container {
  margin-bottom: 32px;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 13px;
  font-weight: 600;
  color: #e9e9e9;
}

.field input, .field select {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #3a3b49;
  border-radius: 8px;
  background: #2a2b38;
  color: #e0e0e0;
}

.total span {
  font-weight: 700;
  color: #ffeba7;
}

.table-container {
  margin-top: 20px;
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

ul {
  margin: 0;
  padding-left: 16px;
}
</style>
