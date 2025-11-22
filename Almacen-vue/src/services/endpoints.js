// src/services/endpoints.js
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const endpoints = {
  auth: {
    login: `${BASE_URL}/auth/login`,
    register: `${BASE_URL}/auth/register`,
  },
  empresas: {
    list: `${BASE_URL}/empresas`,
    byId: (id) => `${BASE_URL}/empresas/${id}`,
  },
  articulos: {
    list: `${BASE_URL}/articulos`,
    create: `${BASE_URL}/articulos`,
    byId: (id) => `${BASE_URL}/articulos/${id}`,
    byEmpresa: (id_empresa) => `${BASE_URL}/articulos/empresa/${id_empresa}`,
  },
  ventas: {
    list: `${BASE_URL}/ventas`,
    create: `${BASE_URL}/ventas`,
    byId: (id) => `${BASE_URL}/ventas/${id}`,
    estadisticas: (id_empresa) =>
      `${BASE_URL}/ventas/estadisticas/${id_empresa}`,
  },
};
