// src/endpoints.js
const BASE_URL = '/api';

export const endpoints = {
  auth: {
    login: `${BASE_URL}/auth/login`,
  },
  articulos: {
    base: `${BASE_URL}/articulos`,
    byEmpresa: (id_empresa) => `${BASE_URL}/articulos/empresa/${id_empresa}`,
    byId: (id) => `${BASE_URL}/articulos/${id}`,
  },
  ventas: {
    base: `${BASE_URL}/ventas`,
    stats: (id_empresa) => `${BASE_URL}/ventas/stats/${id_empresa}`,
  },
};
