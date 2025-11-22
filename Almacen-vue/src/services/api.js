// src/services/api.js

import {
  getArticulosEjemplo,
  getVentasEjemplo,
  getEmpresasEjemplo,
  getPathExample,
} from "./swaggerData.js";

const USE_MOCK = true;
let currentUser = null;

export const setCurrentUser = (user) => {
  currentUser = user;
  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  } else {
    localStorage.removeItem("user");
  }
};

export const getCurrentUser = () => {
  if (!currentUser) {
    const stored = localStorage.getItem("user");
    if (stored) {
      currentUser = JSON.parse(stored);
    }
  }
  return currentUser;
};

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const mockLogin = async (correo, contraseña) => {
  await delay();

  const loginExample = await getPathExample("/api/auth/login", "post");

  if (!loginExample) {
    throw new Error("❌ No se pudo obtener datos del Swagger");
  }

  if (correo === loginExample.user.correo_corporativo) {
    console.log("✅ Login exitoso para:", correo);
    return loginExample;
  }

  throw new Error(
    "Usuario no encontrado. Intenta con: admin@techsolutions.com"
  );
};

export const api = {
  async get(url) {
    if (USE_MOCK) {
      await delay();

      if (url.includes("/articulos")) {
        const articulos = await getArticulosEjemplo();
        if (!articulos) {
          throw new Error("No se pudieron obtener artículos del Swagger");
        }
        return articulos;
      }

      if (url.includes("/ventas")) {
        const ventas = await getVentasEjemplo();
        if (!ventas) {
          throw new Error("No se pudieron obtener ventas del Swagger");
        }
        return ventas;
      }

      if (url.includes("/empresas")) {
        const empresas = await getEmpresasEjemplo();
        if (!empresas) {
          throw new Error("No se pudieron obtener empresas del Swagger");
        }
        return empresas;
      }

      throw new Error("Endpoint mock no configurado");
    }

    const res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Error en GET");
    }
    return await res.json();
  },

  async post(url, body) {
    if (USE_MOCK) {
      if (url.includes("/auth/login")) {
        return mockLogin(body.correo_corporativo, body.contraseña);
      }

      if (url.includes("/auth/register")) {
        await delay();
        throw new Error("Register mock no implementado");
      }

      if (url.includes("/articulos")) {
        await delay();
        throw new Error("POST articulos no implementado en mock");
      }

      throw new Error("Endpoint mock no configurado");
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Error en POST");
    }
    return await res.json();
  },

  async put(url, body) {
    if (USE_MOCK) {
      await delay();
      throw new Error("PUT mock no implementado aún");
    }

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Error en PUT");
    }
    return await res.json();
  },

  async delete(url) {
    if (USE_MOCK) {
      await delay();
      throw new Error("DELETE mock no implementado aún");
    }

    const res = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Error en DELETE");
    }
    return await res.json();
  },
};
