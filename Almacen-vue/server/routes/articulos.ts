// en resumen este codigo define las rutas y controladores para gestionar los artículos en una API RESTful utilizando Express y MySQL. Incluye operaciones CRUD (Crear, Leer, Actualizar, Eliminar) para artículos, así como la capacidad de actualizar el stock de un artículo y obtener artículos por empresa. Además, utiliza Swagger para documentar las rutas de la API. Lo que es esencial para la gestion de inventarios en una aplicacion de almacen.

// server/routes/articulos.ts
import express, { Request, Response } from "express";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "../config/db.js";
import { Articulo } from "../types/index.js";

const router = express.Router();

/**
 * @swagger
 * /api/articulos:
 *   get:
 *     summary: Obtener todos los artículos
 *     tags: [Artículos]
 *     parameters:
 *       - in: query
 *         name: id_empresa
 *         schema:
 *           type: integer
 *         description: Filtrar artículos por empresa (opcional)
 *     responses:
 *       200:
 *         description: Lista de artículos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Articulo'
 *       500:
 *         description: Error del servidor
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const { id_empresa } = req.query;

    let query = `
      SELECT 
        a.id_articulo,
        a.nombre_articulo,
        a.descripcion,
        a.precio,
        a.stock,
        a.id_empresa,
        a.fecha_registro,
        e.nombre_empresa
      FROM articulos a
      INNER JOIN empresas e ON a.id_empresa = e.id_empresa
    `;

    const params: any[] = [];

    if (id_empresa) {
      query += " WHERE a.id_empresa = ?";
      params.push(id_empresa);
    }

    query += " ORDER BY a.nombre_articulo";

    const [articulos] = await pool.query<RowDataPacket[]>(query, params);
    res.json(articulos);
  } catch (error) {
    console.error("Error al obtener artículos:", error);
    res.status(500).json({ error: "Error al obtener artículos" });
  }
});

/**
 * @swagger
 * /api/articulos/{id}:
 *   get:
 *     summary: Obtener un artículo por ID
 *     tags: [Artículos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del artículo
 *     responses:
 *       200:
 *         description: Artículo encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Articulo'
 *       404:
 *         description: Artículo no encontrado
 *       500:
 *         description: Error del servidor
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [articulos] = await pool.query<RowDataPacket[]>(
      `SELECT 
        a.id_articulo,
        a.nombre_articulo,
        a.descripcion,
        a.precio,
        a.stock,
        a.id_empresa,
        a.fecha_registro,
        e.nombre_empresa
      FROM articulos a
      INNER JOIN empresas e ON a.id_empresa = e.id_empresa
      WHERE a.id_articulo = ?`,
      [id]
    );

    if (articulos.length === 0) {
      return res.status(404).json({ error: "Artículo no encontrado" });
    }

    res.json(articulos[0]);
  } catch (error) {
    console.error("Error al obtener artículo:", error);
    res.status(500).json({ error: "Error al obtener artículo" });
  }
});

/**
 * @swagger
 * /api/articulos:
 *   post:
 *     summary: Crear un nuevo artículo
 *     tags: [Artículos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre_articulo
 *               - precio
 *               - stock
 *               - id_empresa
 *             properties:
 *               nombre_articulo:
 *                 type: string
 *                 example: Laptop HP
 *               descripcion:
 *                 type: string
 *                 example: Laptop HP 15.6" Intel Core i5
 *               precio:
 *                 type: number
 *                 example: 1500.50
 *               stock:
 *                 type: integer
 *                 example: 10
 *               id_empresa:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Artículo creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Artículo creado exitosamente
 *                 articuloId:
 *                   type: integer
 *                   example: 1
 *       400:
 *         description: Error de validación
 *       500:
 *         description: Error del servidor
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const { nombre_articulo, descripcion, precio, stock, id_empresa } =
      req.body;

    // Validaciones
    if (!nombre_articulo || !precio || stock === undefined || !id_empresa) {
      return res.status(400).json({
        error:
          "nombre_articulo, precio, stock e id_empresa son campos requeridos",
      });
    }

    if (precio < 0) {
      return res.status(400).json({ error: "El precio no puede ser negativo" });
    }

    if (stock < 0) {
      return res.status(400).json({ error: "El stock no puede ser negativo" });
    }

    // Verificar si la empresa existe
    const [empresas] = await pool.query<RowDataPacket[]>(
      "SELECT id_empresa FROM empresas WHERE id_empresa = ?",
      [id_empresa]
    );

    if (empresas.length === 0) {
      return res
        .status(400)
        .json({ error: "La empresa especificada no existe" });
    }

    // Insertar artículo
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO articulos (nombre_articulo, descripcion, precio, stock, id_empresa) 
       VALUES (?, ?, ?, ?, ?)`,
      [nombre_articulo, descripcion || null, precio, stock, id_empresa]
    );

    res.status(201).json({
      message: "Artículo creado exitosamente",
      articuloId: result.insertId,
    });
  } catch (error) {
    console.error("Error al crear artículo:", error);
    res.status(500).json({ error: "Error al crear artículo" });
  }
});

/**
 * @swagger
 * /api/articulos/{id}:
 *   put:
 *     summary: Actualizar un artículo
 *     tags: [Artículos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del artículo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre_articulo:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               precio:
 *                 type: number
 *               stock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Artículo actualizado exitosamente
 *       404:
 *         description: Artículo no encontrado
 *       400:
 *         description: Error de validación
 *       500:
 *         description: Error del servidor
 */
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nombre_articulo, descripcion, precio, stock } = req.body;

    // Validar que al menos un campo esté presente
    if (
      !nombre_articulo &&
      !descripcion &&
      precio === undefined &&
      stock === undefined
    ) {
      return res.status(400).json({
        error: "Debe proporcionar al menos un campo para actualizar",
      });
    }

    // Validar valores si están presentes
    if (precio !== undefined && precio < 0) {
      return res.status(400).json({ error: "El precio no puede ser negativo" });
    }

    if (stock !== undefined && stock < 0) {
      return res.status(400).json({ error: "El stock no puede ser negativo" });
    }

    // Construir query dinámicamente
    const updates: string[] = [];
    const values: any[] = [];

    if (nombre_articulo !== undefined) {
      updates.push("nombre_articulo = ?");
      values.push(nombre_articulo);
    }
    if (descripcion !== undefined) {
      updates.push("descripcion = ?");
      values.push(descripcion);
    }
    if (precio !== undefined) {
      updates.push("precio = ?");
      values.push(precio);
    }
    if (stock !== undefined) {
      updates.push("stock = ?");
      values.push(stock);
    }

    values.push(id);

    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE articulos SET ${updates.join(", ")} WHERE id_articulo = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Artículo no encontrado" });
    }

    res.json({ message: "Artículo actualizado exitosamente" });
  } catch (error) {
    console.error("Error al actualizar artículo:", error);
    res.status(500).json({ error: "Error al actualizar artículo" });
  }
});

/**
 * @swagger
 * /api/articulos/{id}:
 *   delete:
 *     summary: Eliminar un artículo
 *     tags: [Artículos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del artículo
 *     responses:
 *       200:
 *         description: Artículo eliminado exitosamente
 *       404:
 *         description: Artículo no encontrado
 *       500:
 *         description: Error del servidor
 */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query<ResultSetHeader>(
      "DELETE FROM articulos WHERE id_articulo = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Artículo no encontrado" });
    }

    res.json({ message: "Artículo eliminado exitosamente" });
  } catch (error) {
    console.error("Error al eliminar artículo:", error);
    res.status(500).json({ error: "Error al eliminar artículo" });
  }
});

/**
 * @swagger
 * /api/articulos/{id}/stock:
 *   patch:
 *     summary: Actualizar solo el stock de un artículo
 *     tags: [Artículos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del artículo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cantidad
 *             properties:
 *               cantidad:
 *                 type: integer
 *                 description: Cantidad a sumar o restar del stock (puede ser negativa)
 *                 example: 5
 *     responses:
 *       200:
 *         description: Stock actualizado exitosamente
 *       400:
 *         description: Stock insuficiente o cantidad inválida
 *       404:
 *         description: Artículo no encontrado
 *       500:
 *         description: Error del servidor
 */
router.patch("/:id/stock", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { cantidad } = req.body;

    if (cantidad === undefined) {
      return res.status(400).json({ error: "La cantidad es requerida" });
    }

    // Obtener stock actual
    const [articulos] = await pool.query<RowDataPacket[]>(
      "SELECT stock FROM articulos WHERE id_articulo = ?",
      [id]
    );

    if (articulos.length === 0) {
      return res.status(404).json({ error: "Artículo no encontrado" });
    }

    const stockActual = articulos[0].stock;
    const nuevoStock = stockActual + cantidad;

    if (nuevoStock < 0) {
      return res.status(400).json({
        error: "Stock insuficiente",
        stockActual: stockActual,
        cantidadSolicitada: Math.abs(cantidad),
      });
    }

    // Actualizar stock
    await pool.query<ResultSetHeader>(
      "UPDATE articulos SET stock = ? WHERE id_articulo = ?",
      [nuevoStock, id]
    );

    res.json({
      message: "Stock actualizado exitosamente",
      stockAnterior: stockActual,
      stockNuevo: nuevoStock,
    });
  } catch (error) {
    console.error("Error al actualizar stock:", error);
    res.status(500).json({ error: "Error al actualizar stock" });
  }
});

/**
 * @swagger
 * /api/articulos/empresa/{id_empresa}:
 *   get:
 *     summary: Obtener todos los artículos de una empresa específica
 *     tags: [Artículos]
 *     parameters:
 *       - in: path
 *         name: id_empresa
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la empresa
 *     responses:
 *       200:
 *         description: Lista de artículos de la empresa
 *       404:
 *         description: Empresa no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get("/empresa/:id_empresa", async (req: Request, res: Response) => {
  try {
    const { id_empresa } = req.params;

    // Verificar que la empresa existe
    const [empresas] = await pool.query<RowDataPacket[]>(
      "SELECT id_empresa FROM empresas WHERE id_empresa = ?",
      [id_empresa]
    );

    if (empresas.length === 0) {
      return res.status(404).json({ error: "Empresa no encontrada" });
    }

    // Obtener artículos de la empresa
    const [articulos] = await pool.query<RowDataPacket[]>(
      `SELECT 
        a.id_articulo,
        a.nombre_articulo,
        a.descripcion,
        a.precio,
        a.stock,
        a.id_empresa,
        a.fecha_registro,
        e.nombre_empresa
      FROM articulos a
      INNER JOIN empresas e ON a.id_empresa = e.id_empresa
      WHERE a.id_empresa = ?
      ORDER BY a.nombre_articulo`,
      [id_empresa]
    );

    res.json(articulos);
  } catch (error) {
    console.error("Error al obtener artículos de la empresa:", error);
    res.status(500).json({ error: "Error al obtener artículos" });
  }
});

export default router;
