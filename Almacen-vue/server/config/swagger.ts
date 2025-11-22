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
