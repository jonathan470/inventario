import mysql from "mysql2/promise";
import mysqlBase from "mysql2";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta absoluta al certificado (funciona en Render)
const caPath = path.resolve(__dirname, "..", "config", "certs", "ca.pem");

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

// Pool
const pool = mysql.createPool(dbConfig);

// Logs opcionales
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
