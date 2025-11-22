<template>
  <div class="articulos">
    <div class="header-section">
      <h2 class="title">Artículos</h2>
      <button class="btn-add" @click="showForm = !showForm">
        {{ showForm ? "Cancelar" : "+ Nuevo Artículo" }}
      </button>
    </div>

    <!-- Formulario para agregar -->
    <div v-if="showForm" class="form-section">
      <h3>Agregar nuevo artículo</h3>
      <form @submit.prevent="addArticulo" class="form">
        <div class="form-row">
          <div class="form-group">
            <label>Nombre</label>
            <input v-model="newArticulo.nombre_articulo" type="text" required />
          </div>
          <div class="form-group">
            <label>Descripción</label>
            <input v-model="newArticulo.descripcion" type="text" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Precio</label>
            <input
              v-model.number="newArticulo.precio"
              type="number"
              step="0.01"
              required
            />
          </div>
          <div class="form-group">
            <label>Stock</label>
            <input v-model.number="newArticulo.stock" type="number" required />
          </div>
        </div>
        <button type="submit" class="btn-submit">Guardar Artículo</button>
      </form>
    </div>

    <!-- Tabla de artículos -->
    <div class="table-section">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="articulo in articulos" :key="articulo.id_articulo">
            <td>{{ articulo.id_articulo }}</td>
            <td>{{ articulo.nombre_articulo }}</td>
            <td>{{ articulo.descripcion }}</td>
            <td>${{ articulo.precio }}</td>
            <td>{{ articulo.stock }}</td>
            <td>
              <button class="btn-edit">Editar</button>
              <button class="btn-delete">Eliminar</button>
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

const articulos = ref([]);
const showForm = ref(false);
const newArticulo = ref({
  nombre_articulo: "",
  descripcion: "",
  precio: 0,
  stock: 0,
  id_empresa: 1,
});

const loadArticulos = async () => {
  try {
    articulos.value = await api.get(endpoints.articulos.list);
  } catch (err) {
    console.error("Error cargando artículos:", err);
  }
};

const addArticulo = async () => {
  try {
    const response = await api.post(
      endpoints.articulos.create,
      newArticulo.value
    );
    articulos.value.push(response);
    newArticulo.value = {
      nombre_articulo: "",
      descripcion: "",
      precio: 0,
      stock: 0,
      id_empresa: 1,
    };
    showForm.value = false;
  } catch (err) {
    console.error("Error agregando artículo:", err);
  }
};

onMounted(() => {
  loadArticulos();
});
</script>

<style scoped>
.articulos {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #ffeba7;
  margin: 0;
}

.btn-add {
  background: #ffeba7;
  color: #2a2b38;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.btn-add:hover {
  background: #efd987;
}

.form-section {
  background: rgba(255, 235, 167, 0.05);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid #3a3b49;
}

.form-section h3 {
  margin: 0 0 16px;
  color: #ffeba7;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
  color: #e9e9e9;
}

.form-group input {
  padding: 10px 12px;
  border: 1px solid #3a3b49;
  border-radius: 6px;
  background: #1f2029;
  color: #e0e0e0;
  font-size: 14px;
}

.btn-submit {
  background: #4caf50;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.btn-submit:hover {
  background: #45a049;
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

.btn-edit,
.btn-delete {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  margin-right: 6px;
  transition: opacity 0.3s;
}

.btn-edit {
  background: #2196f3;
  color: white;
}

.btn-delete {
  background: #f44336;
  color: white;
}

.btn-edit:hover,
.btn-delete:hover {
  opacity: 0.8;
}
</style>
