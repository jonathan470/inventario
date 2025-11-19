// aqui va la configuracion de la base de datos la cual esta en mysql y se conecta con aiven

import mysql from "mysql2/promise";
import mysqlBase from "mysql2";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta fija al certificado dentro del build final
const caPath = path.join(__dirname, "ca.pem");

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
  ssl: {
    ca: fs.readFileSync(caPath),
    rejectUnauthorized: true,
  },
};

// Crear pool de conexiones
const pool = mysql.createPool(dbConfig);

// Versión sin promesas solo para logs
const poolBase = mysqlBase.createPool(dbConfig);

poolBase.on("connection", () => {
  console.log("🔗 Nueva conexión establecida en el pool");
});

poolBase.on("error", (err) => {
  console.error("❌ Error en el pool de conexiones:", err);
});

export const testConnection = async (): Promise<void> => {
  try {
    const conn = await pool.getConnection();
    console.log("✅ Conexión a MySQL (Aiven) establecida exitosamente");
    conn.release();
  } catch (error) {
    console.error("❌ Error conectando a la base de datos:", error);
    throw error;
  }
};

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
