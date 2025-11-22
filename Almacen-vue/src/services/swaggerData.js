const SWAGGER_URL = "http://localhost:3000/api-docs.json";

let swaggerSpec = null;

// Datos hardcodeados como fallback (mismos que en Swagger)
const fallbackExamples = {
  "/api/auth/login": {
    post: {
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      user: {
        id_usuario: 1,
        correo_corporativo: "admin@techsolutions.com",
        nombre_completo: "Administrador General",
        id_empresa: 1,
        activo: true,
      },
    },
  },
  "/api/articulos": {
    get: [
      {
        id_articulo: 1,
        nombre_articulo: "Laptop HP",
        descripcion: "Laptop 15.6 pulgadas",
        precio: 1200.5,
        stock: 15,
        id_empresa: 1,
        fecha_registro: "2024-01-15T10:30:00Z",
      },
      {
        id_articulo: 2,
        nombre_articulo: "Mouse Logitech",
        descripcion: "Mouse inalámbrico",
        precio: 25.99,
        stock: 50,
        id_empresa: 1,
        fecha_registro: "2024-01-15T10:30:00Z",
      },
      {
        id_articulo: 3,
        nombre_articulo: "Teclado Mecánico",
        descripcion: "Teclado RGB",
        precio: 89.99,
        stock: 5,
        id_empresa: 1,
        fecha_registro: "2024-01-15T10:30:00Z",
      },
    ],
  },
  "/api/ventas": {
    get: [
      {
        id_venta: 1,
        id_usuario: 1,
        id_empresa: 1,
        fecha_venta: "2024-01-20T14:30:00Z",
        total: 1336.48,
        metodo_pago: "tarjeta",
      },
      {
        id_venta: 2,
        id_usuario: 2,
        id_empresa: 1,
        fecha_venta: "2024-01-21T09:15:00Z",
        total: 250.5,
        metodo_pago: "efectivo",
      },
      {
        id_venta: 3,
        id_usuario: 1,
        id_empresa: 1,
        fecha_venta: "2024-01-22T16:45:00Z",
        total: 1500,
        metodo_pago: "transferencia",
      },
    ],
  },
  "/api/empresas": {
    get: [
      {
        id_empresa: 1,
        nombre_empresa: "TechSolutions",
        fecha_registro: "2024-01-15T10:30:00Z",
      },
    ],
  },
};

export const getSwaggerSpec = async () => {
  if (swaggerSpec) {
    return swaggerSpec;
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(SWAGGER_URL, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    swaggerSpec = await response.json();
    console.log("✅ Swagger spec cargado desde servidor");
    return swaggerSpec;
  } catch (err) {
    console.warn("⚠️ Usando datos fallback:", err.message);
    return null;
  }
};

export const getPathExample = async (path, method = "get") => {
  const spec = await getSwaggerSpec();

  // Intentar obtener de Swagger primero
  if (spec?.paths?.[path]) {
    const pathObj = spec.paths[path];
    const methodObj = pathObj[method.toLowerCase()];

    if (methodObj?.responses) {
      const successResponse = Object.values(methodObj.responses).find(
        (resp) => resp.content?.["application/json"]
      );

      if (successResponse?.content?.["application/json"]?.example) {
        console.log(`✅ Datos desde Swagger: ${method.toUpperCase()} ${path}`);
        return successResponse.content["application/json"].example;
      }
    }
  }

  // Fallback a datos hardcodeados
  if (fallbackExamples[path]?.[method.toLowerCase()]) {
    console.log(`📦 Usando fallback: ${method.toUpperCase()} ${path}`);
    return fallbackExamples[path][method.toLowerCase()];
  }

  console.error(`❌ No hay datos para: ${method.toUpperCase()} ${path}`);
  return null;
};

export const getArticulosEjemplo = async () => {
  return await getPathExample("/api/articulos", "get");
};

export const getVentasEjemplo = async () => {
  return await getPathExample("/api/ventas", "get");
};

export const getEmpresasEjemplo = async () => {
  return await getPathExample("/api/empresas", "get");
};
