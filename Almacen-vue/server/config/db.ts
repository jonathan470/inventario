// aqui va la configuracion de la base de datos la cual esta en mysql y se conecta con aiven

import mysql from "mysql2/promise";
import mysqlBase from "mysql2"; // Importar versión sin promesas
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración de la conexión
const dbConfig: mysql.PoolOptions = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "defaultdb",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
};

// Solo agregar SSL si estamos en Aiven (producción)
if (process.env.DB_SSL_CA_PATH) {
  try {
    const caPath = path.resolve(__dirname, process.env.DB_SSL_CA_PATH);
    dbConfig.ssl = {
      ca: fs.readFileSync(caPath),
      rejectUnauthorized: true,
    };
    console.log("✅ SSL configurado correctamente");
  } catch (error) {
    console.error("❌ Error al cargar el certificado SSL:", error);
  }
}

// Crear pool de conexiones con promesas
const pool = mysql.createPool(dbConfig);

// Crear pool sin promesas para eventos (opcional)
const poolBase = mysqlBase.createPool(dbConfig);

// Event listeners para el pool (usando la versión sin promesas)
poolBase.on("connection", () => {
  console.log("🔗 Nueva conexión establecida en el pool");
});

poolBase.on("error", (err) => {
  console.error("❌ Error en el pool de conexiones:", err);
});

// Función para verificar la conexión
export const testConnection = async (): Promise<void> => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Conexión a MySQL (Aiven) establecida exitosamente");
    connection.release();
  } catch (error) {
    console.error("❌ Error conectando a la base de datos:", error);
    throw error;
  }
};

// Función para ejecutar queries
export const query = async <T = any>(
  sql: string,
  params?: any[]
): Promise<T> => {
  try {
    const [results] = await pool.execute(sql, params);
    return results as T;
  } catch (error) {
    console.error("Error ejecutando query:", error);
    throw error;
  }
};

export default pool;
