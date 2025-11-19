// en resumen este codigo configura la conexión a una base de datos MySQL utilizando el paquete mysql2 en un entorno Node.js con TypeScript. Incluye la carga de un certificado SSL para conexiones seguras, la creación de un pool de conexiones para manejar múltiples solicitudes concurrentes, y funciones para probar la conexión y ejecutar consultas SQL de manera segura. Esto es esencial para interactuar con la base de datos en una aplicación web.

// server/config/db.ts

import mysql from "mysql2/promise";
import mysqlBase from "mysql2";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta al certificado dentro de DIST
const caPath = path.join(__dirname, "../config/certs/ca.pem");

let ca: Buffer | undefined;

try {
  ca = fs.readFileSync(caPath);
  console.log("🔐 Certificado SSL cargado correctamente");
} catch (err) {
  console.error("⚠️ No se pudo cargar el certificado SSL:", err);
}

const dbConfig: mysql.PoolOptions = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  ssl: ca
    ? {
        ca,
        rejectUnauthorized: true,
      }
    : undefined, // ← evita crash si Render no copió el archivo
};

// Pool principal
const pool = mysql.createPool(dbConfig);

// Pool para logs
const poolBase = mysqlBase.createPool(dbConfig);
poolBase.on("connection", () => console.log("🔗 Nueva conexión en pool"));
poolBase.on("error", (err) => console.error("❌ Error pool:", err));

export const testConnection = async () => {
  try {
    const conn = await pool.getConnection();
    console.log("✅ Conexión a MySQL exitosa");
    conn.release();
  } catch (error) {
    console.error("❌ Error conectando:", error);
    throw error;
  }
};

export const query = async <T = any>(sql: string, params?: any[]) => {
  try {
    const [results] = await pool.execute(sql, params);
    return results as T;
  } catch (error) {
    console.error("Error ejecutando query:", error);
    throw error;
  }
};

export default pool;
