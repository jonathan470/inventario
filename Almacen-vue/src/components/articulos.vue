<template>
  <div class="articulos-wrapper">
    <h2 class="title">Gestión de Artículos</h2>
    <p class="subtitle">Agrega, edita y elimina artículos del inventario</p>

    <!-- Botón para mostrar formulario -->
    <button class="btn-primary" @click="toggleForm">
      {{ showForm ? 'Cerrar Formulario' : 'Agregar Artículo' }}
    </button>

    <!-- Formulario -->
    <div v-if="showForm" class="form-container">
      <form @submit.prevent="handleSubmit" class="form">
        <div class="field">
          <label>Nombre</label>
          <input v-model="form.nombre" type="text" required />
        </div>

        <div class="field">
          <label>Descripción</label>
          <input v-model="form.descripcion" type="text" required />
        </div>

        <div class="field">
          <label>Precio</label>
          <input v-model="form.precio" type="number" required />
        </div>

        <div class="field">
          <label>Stock</label>
          <input v-model="form.stock" type="number" required />
        </div>

        <button type="submit" class="btn-primary">
          {{ editMode ? 'Actualizar' : 'Agregar' }}
        </button>
      </form>
    </div>

    <!-- Lista de artículos -->
    <div class="table-container">
      <h3>Lista de Artículos</h3>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="art in articulos" :key="art.id">
            <td>{{ art.nombre }}</td>
            <td>{{ art.descripcion }}</td>
            <td>${{ art.precio }}</td>
            <td>{{ art.stock }}</td>
            <td>
              <button class="btn-secondary" @click="editArticulo(art)">Editar</button>
              <button class="btn-danger" @click="deleteArticulo(art.id)">Eliminar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../services/api.js';
import { endpoints } from '../services/endpoints.js';

const articulos = ref([]);
const showForm = ref(false);
const editMode = ref(false);
const form = ref({ id: null, nombre: '', descripcion: '', precio: 0, stock: 0 });

// Cargar artículos al montar
onMounted(async () => {
  await fetchArticulos();
});

const fetchArticulos = async () => {
  try {
    const { data } = await api.get(endpoints.articulos.list);
    articulos.value = data;
  } catch (err) {
    console.error('Error al cargar artículos', err);
  }
};

const toggleForm = () => {
  showForm.value = !showForm.value;
  if (!showForm.value) resetForm();
};

const handleSubmit = async () => {
  try {
    if (editMode.value) {
      await api.put(`${endpoints.articulos.update}/${form.value.id}`, form.value);
    } else {
      await api.post(endpoints.articulos.create, form.value);
    }
    await fetchArticulos();
    resetForm();
    showForm.value = false;
  } catch (err) {
    console.error('Error al guardar artículo', err);
  }
};

const editArticulo = (art) => {
  form.value = { ...art };
  editMode.value = true;
  showForm.value = true;
};

const deleteArticulo = async (id) => {
  try {
    await api.delete(`${endpoints.articulos.delete}/${id}`);
    await fetchArticulos();
  } catch (err) {
    console.error('Error al eliminar artículo', err);
  }
};

const resetForm = () => {
  form.value = { id: null, nombre: '', descripcion: '', precio: 0, stock: 0 };
  editMode.value = false;
};
</script>

<style scoped>
.articulos-wrapper {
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

.btn-secondary {
  background: #4caf50;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  cursor: pointer;
  margin-right: 8px;
}
.btn-secondary:hover { background: #45a049; }

.btn-danger {
  background: #f44336;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  cursor: pointer;
}
.btn-danger:hover { background: #d32f2f; }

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
</style>
