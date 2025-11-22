// en resumen este codigo define las rutas y controladores para gestionar las empresas en una API RESTful utilizando Express y MySQL. Incluye operaciones CRUD (Crear, Leer, Actualizar, Eliminar) para empresas, así como la capacidad de obtener todos los usuarios asociados a una empresa. Además, utiliza Swagger para documentar las rutas de la API. Lo cual es esencial para la gestion de empresas y sus usuarios en una aplicacion de almacen.

// server/routes/empresas.ts
import express, { Request, Response } from "express";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "../config/db.js";

const router = express.Router();

/**
 * @swagger
 * /api/empresas:
 *   get:
 *     summary: Obtener todas las empresas
 *     tags: [Empresas]
 *     responses:
 *       200:
 *         description: Lista de empresas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Empresa'
 *       500:
 *         description: Error del servidor
 */

router.get("/", async (req: Request, res: Response) => {
  try {
    const [empresas] = await pool.query<RowDataPacket[]>(
      "SELECT id_empresa, nombre_empresa, fecha_registro FROM empresas ORDER BY nombre_empresa"
    );

    res.json(empresas);
  } catch (error) {
    console.error("Error al obtener empresas:", error);
    res.status(500).json({ error: "Error al obtener empresas" });
  }
});

/**
 * @swagger
 * /api/empresas/{id}:
 *   get:
 *     summary: Obtener una empresa por ID
 *     tags: [Empresas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la empresa
 *     responses:
 *       200:
 *         description: Empresa encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Empresa'
 *       404:
 *         description: Empresa no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [empresas] = await pool.query<RowDataPacket[]>(
      "SELECT id_empresa, nombre_empresa, fecha_registro FROM empresas WHERE id_empresa = ?",
      [id]
    );

    if (empresas.length === 0) {
      return res.status(404).json({ error: "Empresa no encontrada" });
    }

    res.json(empresas[0]);
  } catch (error) {
    console.error("Error al obtener empresa:", error);
    res.status(500).json({ error: "Error al obtener empresa" });
  }
});

/**
 * @swagger
 * /api/empresas:
 *   post:
 *     summary: Crear una nueva empresa
 *     tags: [Empresas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - Nombre_empresa
 *             properties:
 *               Nombre_empresa:
 *                 type: string
 *                 example: Smart Floors Colombia
 *     responses:
 *       201:
 *         description: Empresa creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Empresa creada exitosamente
 *                 empresaId:
 *                   type: integer
 *                   example: 3
 *       400:
 *         description: Error de validación
 *       500:
 *         description: Error del servidor
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const { nombre_empresa } = req.body;

    if (!nombre_empresa) {
      return res
        .status(400)
        .json({ error: "El nombre de la empresa es requerido" });
    }

    // Verificar si ya existe
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id_empresa FROM empresas WHERE nombre_empresa = ?",
      [nombre_empresa]
    );

    if (existing.length > 0) {
      return res
        .status(400)
        .json({ error: "Ya existe una empresa con ese nombre" });
    }

    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO empresas (nombre_empresa) VALUES (?)",
      [nombre_empresa]
    );

    res.status(201).json({
      message: "Empresa creada exitosamente",
      empresaId: result.insertId,
    });
  } catch (error) {
    console.error("Error al crear empresa:", error);
    res.status(500).json({ error: "Error al crear empresa" });
  }
});

/**
 * @swagger
 * /api/empresas/{id}:
 *   put:
 *     summary: Actualizar una empresa
 *     tags: [Empresas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la empresa
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               Nombre_empresa:
 *                 type: string
 *                 example: Smart Floors Colombia Actualizada
 *     responses:
 *       200:
 *         description: Empresa actualizada exitosamente
 *       404:
 *         description: Empresa no encontrada
 *       500:
 *         description: Error del servidor
 */
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nombre_empresa } = req.body;

    if (!nombre_empresa) {
      return res
        .status(400)
        .json({ error: "El nombre de la empresa es requerido" });
    }

    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE empresas SET nombre_empresa = ? WHERE id_empresa = ?",
      [nombre_empresa, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Empresa no encontrada" });
    }

    res.json({ message: "Empresa actualizada exitosamente" });
  } catch (error) {
    console.error("Error al actualizar empresa:", error);
    res.status(500).json({ error: "Error al actualizar empresa" });
  }
});

/**
 * @swagger
 * /api/empresas/{id}:
 *   delete:
 *     summary: Eliminar una empresa
 *     tags: [Empresas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la empresa
 *     responses:
 *       200:
 *         description: Empresa eliminada exitosamente
 *       400:
 *         description: No se puede eliminar (tiene usuarios asociados)
 *       404:
 *         description: Empresa no encontrada
 *       500:
 *         description: Error del servidor
 */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Verificar si tiene usuarios asociados
    const [usuarios] = await pool.query<RowDataPacket[]>(
      "SELECT id_usuario FROM Usuarios WHERE id_empresa = ?",
      [id]
    );

    if (usuarios.length > 0) {
      return res.status(400).json({
        error:
          "No se puede eliminar la empresa porque tiene usuarios asociados",
      });
    }

    const [result] = await pool.query<ResultSetHeader>(
      "DELETE FROM empresas WHERE id_empresa = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Empresa no encontrada" });
    }

    res.json({ message: "Empresa eliminada exitosamente" });
  } catch (error) {
    console.error("Error al eliminar empresa:", error);
    res.status(500).json({ error: "Error al eliminar empresa" });
  }
});

/**
 * @swagger
 * /api/empresas/{id}/usuarios:
 *   get:
 *     summary: Obtener todos los usuarios de una empresa
 *     tags: [Empresas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la empresa
 *     responses:
 *       200:
 *         description: Lista de usuarios de la empresa
 *       404:
 *         description: Empresa no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get("/:id/usuarios", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Verificar que la empresa existe
    const [empresas] = await pool.query<RowDataPacket[]>(
      "SELECT id_empresa FROM empresas WHERE id_empresa = ?",
      [id]
    );

    if (empresas.length === 0) {
      return res.status(404).json({ error: "Empresa no encontrada" });
    }

    // Obtener usuarios (sin contraseñas)
    const [usuarios] = await pool.query<RowDataPacket[]>(
      `SELECT 
        id_usuario,
        correo_corporativo,
        nombre_completo,
        id_empresa,
        fecha_creacion
      FROM usuarios 
      WHERE id_empresa = ?
      ORDER BY nombre_completo`,
      [id]
    );

    res.json(usuarios);
  } catch (error) {
    console.error("Error al obtener usuarios de la empresa:", error);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

export default router;
