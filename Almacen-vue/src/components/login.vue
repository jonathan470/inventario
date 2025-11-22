<template>
  <div class="login-wrapper">
    <div class="login-card">
      <!-- Imagen a la izquierda -->
      <div class="image-side">
        <div class="image-box">
          <img :src="warehouseImg" alt="Warehouse" />
        </div>
      </div>

      <!-- Formulario a la derecha -->
      <div class="card-form">
        <h2 class="title">Warehouse Management</h2>
        <p class="subtitle">
          Welcome Back. Enter your credentials to access your dashboard.
        </p>

        <form @submit.prevent="handleLogin" class="form">
          <div class="field">
            <label>Email</label>
            <input
              v-model="email"
              type="email"
              placeholder="admin@techsolutions.com"
              required
            />
          </div>

          <div class="field">
            <label>Password</label>
            <input
              v-model="password"
              type="password"
              placeholder="admin123"
              required
            />
          </div>

          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <div class="row options">
            <label><input type="checkbox" /> Remember Me</label>
            <a href="#" class="forgot">Forgot Password?</a>
          </div>

          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? "Logging in..." : "LOGIN" }}
          </button>
        </form>

        <p class="footer">© 2025 Warehouse Inc. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { api, setCurrentUser } from "../services/api.js";
import { endpoints } from "../services/endpoints.js";
import warehouseImg from "../assets/warehouse.jpg";

const email = ref("");
const password = ref("");
const errorMessage = ref("");
const loading = ref(false);
const router = useRouter();

const handleLogin = async () => {
  try {
    loading.value = true;
    errorMessage.value = "";

    console.log("Intentando login con:", email.value);

    const response = await api.post(endpoints.auth.login, {
      correo_corporativo: email.value,
      contraseña: password.value,
    });

    console.log("Login exitoso:", response);

    // Guardar usuario en sesión
    setCurrentUser(response.user);

    // Redirigir al dashboard
    router.push("/principal/dashboard");
  } catch (err) {
    errorMessage.value = err.message || "Credenciales inválidas";
    console.error("Error en login:", err);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #121318;
  padding: 24px;
}

.login-card {
  display: flex;
  width: 800px;
  height: 500px;
  background: #2a2b38;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
}

.image-side {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  padding: 20px;
}

.image-box {
  width: 90%;
  height: 100%;
  border: 3px solid #ffeba7;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.card-form {
  flex: 1.2;
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #f5f5f5;
}

.title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #ffeba7;
}

.subtitle {
  margin: 0 0 20px;
  color: #cfcfcf;
  font-size: 14px;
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

.field input {
  height: 44px;
  padding: 0 12px;
  border: 1px solid #3a3b49;
  border-radius: 8px;
  background: #1f2029;
  color: #e0e0e0;
}

.field input::placeholder {
  color: #9a9aa3;
}

.error-message {
  background: #f44336;
  color: white;
  padding: 10px;
  border-radius: 6px;
  font-size: 13px;
}

.options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.forgot {
  color: #ffeba7;
  text-decoration: none;
}
.forgot:hover {
  text-decoration: underline;
}

.btn-primary {
  margin-top: 10px;
  height: 46px;
  border: none;
  border-radius: 10px;
  background: #ffeba7;
  color: #2a2b38;
  font-weight: 700;
  cursor: pointer;
}
.btn-primary:hover {
  background: #efd987;
}
.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.footer {
  margin-top: 20px;
  font-size: 12px;
  color: #a8a8ae;
  text-align: center;
}
</style>
