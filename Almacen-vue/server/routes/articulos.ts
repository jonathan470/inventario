// esto es el archivo de rutas para la gestión de artículos

// server/routes/articulos.ts
import express, { Request, Response } from "express";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "../config/db.js";
import { Articulo } from "../types/index.js";

const router = express.Router();

/**
 * @swagger
 * /api/articulos:
 *  get:
 *   summary: Obtener todos los artículos
 *  tags: [Artículos]
 *  responses:
 *    200:
 *     description: Lista de artículos
 *    content:
 *     application/json:
 *      schema:
 *      type: array
 *     items:
 *    $ref: '#/components/schemas/Articulo'
 *   500:
 *   description: Error del servidor
 */

router.get("/", async (req: Request, res: Response) => {
  try {
    const [articulos] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM articulos ORDER BY nombre_articulo"
    );
    res.json(articulos);
  } catch (error) {
    console.error("Error al obtener artículos:", error);
    res.status(500).json({ error: "Error al obtener artículos" });
  }
});

export default router;
