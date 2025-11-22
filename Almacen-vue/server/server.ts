// en resumen este codigo configura y arranca un servidor Express con varias rutas y middlewares, maneja errores y señales del sistema, y verifica la conexión a una base de datos MySQL antes de iniciar el servidor. Esto incluye CORS, logging, documentación Swagger, y rutas para autenticación, empresas, artículos y ventas. Tambien maneja rutas no encontradas y errores globales lo cual es esencial para una API REST robusta.

// server/server.ts
import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { testConnection } from "./config/db.js";
import { setupSwagger } from "./config/swagger.js";
import authRoutes from "./routes/auth.mock.js";
import empresasRoutes from "./routes/empresas.js";
import articulosRoutes from "./routes/articulos.js";
import ventasRoutes from "./routes/ventas.js";

// Cargar variables de entorno
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Configuración de CORS
const corsOptions = {
  origin: function (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) {
    // Permitir peticiones sin origin (Postman, apps móviles)
    if (!origin) return callback(null, true);
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

// Middlewares
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Configurar Swagger
setupSwagger(app);

// Rutas
app.use("/api/auth", authRoutes);
app.use("/api/empresas", empresasRoutes);
app.use("/api/articulos", articulosRoutes);
app.use("/api/ventas", ventasRoutes);

// Ruta raíz
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "API Almacén - Servidor funcionando ✅",
    version: "1.0.0",
    environment: process.env.NODE_ENV || "development",
    documentation: "/api-docs",
  });
});

// Ruta de health check
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Manejo de rutas no encontradas
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Ruta no encontrada",
    path: req.path,
  });
});

// Manejo de errores global
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("❌ Error:", err.stack);

  res.status(500).json({
    error: "Error interno del servidor",
    message:
      process.env.NODE_ENV === "production" ? "Error interno" : err.message,
  });
});

// Iniciar servidor
const startServer = async () => {
  try {
    // Verificar conexión a la base de datos
    await testConnection();

    app.listen(PORT, () => {
      console.log("\n🚀 ================================");
      console.log(`   Servidor corriendo en puerto ${PORT}`);
      console.log(`   Entorno: ${process.env.NODE_ENV || "development"}`);
      console.log(`   Docs: http://localhost:${PORT}/api-docs`);
      console.log("================================\n");
    });
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

// Manejo de señales para cierre graceful
process.on("SIGTERM", () => {
  console.log("⚠️ SIGTERM recibido, cerrando servidor...");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("\n⚠️ SIGINT recibido, cerrando servidor...");
  process.exit(0);
});

// Iniciar
startServer();
