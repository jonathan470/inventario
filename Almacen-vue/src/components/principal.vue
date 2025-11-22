<template>
  <div class="principal-wrapper">
    <!-- Header -->
    <header class="app-header">
      <h1 class="logo">Warehouse Management</h1>
      <nav class="nav-bar">
        <router-link to="/dashboard" class="nav-link">Dashboard</router-link>
        <router-link to="/articulos" class="nav-link">Artículos</router-link>
        <router-link to="/ventas" class="nav-link">Ventas</router-link>
        <button class="logout-btn" @click="logout">Cerrar Sesión</button>
      </nav>
    </header>

    <!-- Section dinámico -->
    <main class="app-content">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="app-footer">
      <p>© 2025 Warehouse Inc. | Sistema de gestión de almacén</p>
      <p>Versión 1.0.0 | Desarrollado por GERSSON</p>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const logout = () => {
  // Aquí puedes limpiar tokens o sesión si usas auth
  router.push('/login');
};
</script>

<style scoped>
.principal-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #121318; /* mismo fondo que login */
  color: #f5f5f5;
}

/* Header */
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #2a2b38;
  padding: 16px 32px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: #ffeba7;
}

.nav-bar {
  display: flex;
  gap: 20px;
  align-items: center;
}

.nav-link {
  color: #f5f5f5;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.nav-link:hover {
  color: #ffeba7;
}

.logout-btn {
  background: #ffeba7;
  color: #2a2b38;
  border: none;
  border-radius: 6px;
  padding: 8px 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
}

.logout-btn:hover {
  background: #efd987;
}

/* Section dinámico */
.app-content {
  flex: 1;
  padding: 32px;
  background: #1f2029;
  border-radius: 12px;
  margin: 20px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.25);
}

/* Footer */
.app-footer {
  background: #2a2b38;
  text-align: center;
  padding: 16px;
  font-size: 13px;
  color: #a8a8ae;
  border-top: 1px solid #3a3b49;
}
</style>
