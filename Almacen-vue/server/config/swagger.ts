// en resumen este codigo configura la documentación de la API REST utilizando Swagger en un servidor Express. Define los esquemas de datos, rutas y seguridad para la API, permitiendo a los desarrolladores explorar y probar los endpoints de manera interactiva. Esto es esencial para mantener una documentación clara y accesible de la API.

// server/config/swagger.ts
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Application } from "express";
import { format } from "path";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Almacén - Documentación",
      version: "1.0.0",
      description:
        "API REST para sistema de gestión de almacén con autenticación y control de empresas",
      contact: {
        name: "Equipo de Desarrollo",
        email: "dev@almacen.com",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Servidor de desarrollo",
      },
      {
        url: "https://tudominio.com",
        description: "Servidor de producción",
      },
    ],
    components: {
      schemas: {
        Empresa: {
          type: "object",
          required: ["Nombre_empresa"],
          properties: {
            id_empresa: {
              type: "integer",
              description: "ID único de la empresa",
            },
            nombre_empresa: {
              type: "string",
              description: "Nombre de la empresa",
            },
            fecha_registro: {
              type: "string",
              format: "date-time",
              description: "Fecha de registro",
            },
          },
          example: {
            id_empresa: 1,
            nombre_empresa: "TechSolutions",
            fecha_registro: "2024-01-15T10:30:00Z",
          },
        },
        Usuario: {
          type: "object",
          required: [
            "correo_corporativo",
            "nombre_completo",
            "contraseña",
            "id_empresa",
          ],
          properties: {
            id_usuario: {
              type: "integer",
              description: "ID único del usuario",
            },
            correo_corporativo: {
              type: "string",
              format: "email",
              description: "Correo corporativo del usuario",
            },
            nombre_completo: {
              type: "string",
              description: "Nombre completo del usuario",
            },
            contraseña: {
              type: "string",
              format: "password",
              description: "Contraseña del usuario (hasheada)",
            },
            id_empresa: {
              type: "integer",
              description: "ID de la empresa a la que pertenece",
            },
            fecha_creacion: {
              type: "string",
              format: "date-time",
            },
            ultimo_acceso: {
              type: "string",
              format: "date-time",
            },
            activo: {
              type: "boolean",
            },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["correo_corporativo", "contraseña"],
          properties: {
            correo_corporativo: {
              type: "string",
              format: "email",
            },
            contraseña: {
              type: "string",
              format: "password",
            },
          },
        },
        RegisterRequest: {
          type: "object",
          required: [
            "correo_corporativo",
            "nombre_completo",
            "contraseña",
            "id_empresa",
          ],
          properties: {
            correo_corporativo: {
              type: "string",
              format: "email",
            },
            nombre_completo: {
              type: "string",
            },
            contraseña: {
              type: "string",
              format: "password",
            },
            id_empresa: {
              type: "integer",
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            error: {
              type: "string",
            },
          },
        },
        Success: {
          type: "object",
          properties: {
            message: {
              type: "string",
            },
          },
        },
        // ultimas modificicaciones que se hicieron
        Articulo: {
          type: "object",
          required: ["nombre_articulo", "precio", "stock", "id_empresa"],
          properties: {
            id_articulo: {
              type: "integer",
              description: "ID único del artículo",
            },
            nombre_articulo: {
              type: "string",
              description: "Nombre del artículo",
            },
            descripcion: {
              type: "string",
              description: "Descripción del artículo",
            },
            precio: {
              type: "number",
              format: "float",
              description: "Precio del artículo (DECIMAL 10,2)",
            },
            stock: {
              type: "integer",
              description: "Cantidad disponible en stock",
            },
            id_empresa: {
              type: "integer",
              description:
                "Empresa a la que pertenece el artículo (FK empresas.id_empresa)",
            },
            fecha_registro: {
              type: "string",
              format: "date-time",
              description: "Fecha en que se registró el artículo",
            },
          },
        },
        Venta: {
          type: "object",
          required: ["id_usuario", "id_empresa", "total", "metodo_pago"],
          properties: {
            id_venta: {
              type: "integer",
              description: "ID único de la venta",
            },
            id_usuario: {
              type: "integer",
              description: "ID del usuario que realizó la venta",
            },
            id_empresa: {
              type: "integer",
              description: "ID de la empresa",
            },
            fecha_venta: {
              type: "string",
              format: "date-time",
              description: "Fecha de la venta",
            },
            total: {
              type: "number",
              format: "float",
              description: "Total de la venta",
            },
            metodo_pago: {
              type: "string",
              enum: ["efectivo", "tarjeta", "transferencia", "otro"],
              description: "Método de pago",
            },
          },
        },
        DetalleVenta: {
          type: "object",
          properties: {
            id_detalle: {
              type: "integer",
            },
            id_venta: {
              type: "integer",
            },
            id_articulo: {
              type: "integer",
            },
            cantidad: {
              type: "integer",
            },
            precio_unitario: {
              type: "number",
              format: "float",
            },
            subtotal: {
              type: "number",
              format: "float",
            },
          },
        },
        ArticulosEjemplo: {
          type: "array",
          items: { $ref: "#/components/schemas/Articulo" },
          example: [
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
        VentasEjemplo: {
          type: "array",
          items: { $ref: "#/components/schemas/Venta" },
          example: [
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
      },
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    paths: {
      "/api/auth/login": {
        post: {
          tags: ["Autenticación"],
          summary: "Login de usuario",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/LoginRequest",
                },
                example: {
                  correo_corporativo: "admin@techsolutions.com",
                  contraseña: "admin123",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Login exitoso",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      token: {
                        type: "string",
                      },
                      user: {
                        $ref: "#/components/schemas/Usuario",
                      },
                    },
                  },
                  example: {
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
              },
            },
            401: {
              description: "Credenciales inválidas",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                  example: {
                    error: "Usuario no encontrado",
                  },
                },
              },
            },
          },
        },
      },
      "/api/articulos": {
        get: {
          tags: ["Artículos"],
          summary: "Obtener todos los artículos",
          security: [
            {
              bearerAuth: [],
            },
          ],
          responses: {
            200: {
              description: "Lista de artículos",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ArticulosEjemplo",
                  },
                },
              },
            },
            401: {
              description: "No autorizado",
            },
          },
        },
        post: {
          tags: ["Artículos"],
          summary: "Crear nuevo artículo",
          security: [
            {
              bearerAuth: [],
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Articulo",
                },
                example: {
                  nombre_articulo: "Monitor LG 24",
                  descripcion: "Monitor Full HD",
                  precio: 250,
                  stock: 20,
                  id_empresa: 1,
                },
              },
            },
          },
          responses: {
            201: {
              description: "Artículo creado exitosamente",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Articulo",
                  },
                  example: {
                    id_articulo: 4,
                    nombre_articulo: "Monitor LG 24",
                    descripcion: "Monitor Full HD",
                    precio: 250,
                    stock: 20,
                    id_empresa: 1,
                    fecha_registro: "2024-01-25T10:30:00Z",
                  },
                },
              },
            },
          },
        },
      },
      "/api/articulos/{id}": {
        get: {
          tags: ["Artículos"],
          summary: "Obtener artículo por ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: {
                type: "integer",
              },
            },
          ],
          security: [
            {
              bearerAuth: [],
            },
          ],
          responses: {
            200: {
              description: "Artículo encontrado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Articulo",
                  },
                  example: {
                    id_articulo: 1,
                    nombre_articulo: "Laptop HP",
                    descripcion: "Laptop 15.6 pulgadas",
                    precio: 1200.5,
                    stock: 15,
                    id_empresa: 1,
                    fecha_registro: "2024-01-15T10:30:00Z",
                  },
                },
              },
            },
          },
        },
      },
      "/api/ventas": {
        get: {
          tags: ["Ventas"],
          summary: "Obtener todas las ventas",
          security: [
            {
              bearerAuth: [],
            },
          ],
          responses: {
            200: {
              description: "Lista de ventas",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/VentasEjemplo",
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ["Ventas"],
          summary: "Crear nueva venta",
          security: [
            {
              bearerAuth: [],
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Venta",
                },
                example: {
                  id_usuario: 1,
                  id_empresa: 1,
                  total: 500,
                  metodo_pago: "tarjeta",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Venta creada exitosamente",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Venta",
                  },
                  example: {
                    id_venta: 4,
                    id_usuario: 1,
                    id_empresa: 1,
                    fecha_venta: "2024-01-25T14:30:00Z",
                    total: 500,
                    metodo_pago: "tarjeta",
                  },
                },
              },
            },
          },
        },
      },
      "/api/ventas/{id}": {
        get: {
          tags: ["Ventas"],
          summary: "Obtener venta por ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: {
                type: "integer",
              },
            },
          ],
          security: [
            {
              bearerAuth: [],
            },
          ],
          responses: {
            200: {
              description: "Venta encontrada",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Venta",
                  },
                  example: {
                    id_venta: 1,
                    id_usuario: 1,
                    id_empresa: 1,
                    fecha_venta: "2024-01-20T14:30:00Z",
                    total: 1336.48,
                    metodo_pago: "tarjeta",
                  },
                },
              },
            },
          },
        },
      },
      "/api/empresas": {
        get: {
          tags: ["Empresas"],
          summary: "Obtener todas las empresas",
          security: [
            {
              bearerAuth: [],
            },
          ],
          responses: {
            200: {
              description: "Lista de empresas",
              content: {
                "application/json": {
                  schema: {
                    type: "array",
                    items: {
                      $ref: "#/components/schemas/Empresa",
                    },
                  },
                  example: [
                    {
                      id_empresa: 1,
                      nombre_empresa: "TechSolutions",
                      fecha_registro: "2024-01-15T10:30:00Z",
                    },
                  ],
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ["./routes/*.ts"], // Path a los archivos con anotaciones
};

const swaggerSpec = swaggerJsdoc(options);

export const setupSwagger = (app: Application): void => {
  // Documentación en JSON
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  // Interfaz Swagger UI
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customCss: ".swagger-ui .topbar { display: none }",
      customSiteTitle: "API Almacén - Documentación",
    })
  );

  console.log("📚 Swagger docs disponibles en: http://localhost:3000/api-docs");
};

export default swaggerSpec;
