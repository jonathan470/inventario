// en resumen este codigo define las rutas y controladores para gestionar las ventas en una API RESTful utilizando Express y MySQL. Incluye operaciones CRUD (Crear, Leer, Actualizar, Eliminar) para ventas, así como la capacidad de obtener estadísticas de ventas por empresa. Además, utiliza Swagger para documentar las rutas de la API. Lo cual es esencial para la gestion de ventas en una aplicacion de almacen.

// server/routes/ventas.ts
import express, { Request, Response } from "express";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "../config/db.js";
import { CrearVentaRequest, Venta, VentaCompleta } from "../types/index.js";

const router = express.Router();

/**
 * @swagger
 * /api/ventas:
 *   get:
 *     summary: Obtener todas las ventas
 *     tags: [Ventas]
 *     parameters:
 *       - in: query
 *         name: id_empresa
 *         schema:
 *           type: integer
 *         description: Filtrar ventas por empresa
 *       - in: query
 *         name: fecha_desde
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha desde (YYYY-MM-DD)
 *       - in: query
 *         name: fecha_hasta
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha hasta (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Lista de ventas
 *       500:
 *         description: Error del servidor
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const { id_empresa, fecha_desde, fecha_hasta } = req.query;

    let query = `
      SELECT 
        v.id_venta,
        v.id_usuario,
        v.id_empresa,
        v.fecha_venta,
        v.total,
        v.metodo_pago,
        u.nombre_completo as usuario_nombre,
        e.nombre_empresa
      FROM ventas v
      INNER JOIN usuarios u ON v.id_usuario = u.id_usuario
      INNER JOIN empresas e ON v.id_empresa = e.id_empresa
      WHERE 1=1
    `;

    const params: any[] = [];

    if (id_empresa) {
      query += " AND v.id_empresa = ?";
      params.push(id_empresa);
    }

    if (fecha_desde) {
      query += " AND DATE(v.fecha_venta) >= ?";
      params.push(fecha_desde);
    }

    if (fecha_hasta) {
      query += " AND DATE(v.fecha_venta) <= ?";
      params.push(fecha_hasta);
    }

    query += " ORDER BY v.fecha_venta DESC";

    const [ventas] = await pool.query<RowDataPacket[]>(query, params);
    res.json(ventas);
  } catch (error) {
    console.error("Error al obtener ventas:", error);
    res.status(500).json({ error: "Error al obtener ventas" });
  }
});

/**
 * @swagger
 * /api/ventas/{id}:
 *   get:
 *     summary: Obtener una venta por ID con sus detalles
 *     tags: [Ventas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *     responses:
 *       200:
 *         description: Venta con detalles
 *       404:
 *         description: Venta no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Obtener información de la venta
    const [ventas] = await pool.query<RowDataPacket[]>(
      `SELECT 
        v.id_venta,
        v.id_usuario,
        v.id_empresa,
        v.fecha_venta,
        v.total,
        v.metodo_pago,
        u.nombre_completo as usuario_nombre,
        e.nombre_empresa
      FROM ventas v
      INNER JOIN usuarios u ON v.id_usuario = u.id_usuario
      INNER JOIN empresas e ON v.id_empresa = e.id_empresa
      WHERE v.id_venta = ?`,
      [id]
    );

    if (ventas.length === 0) {
      return res.status(404).json({ error: "Venta no encontrada" });
    }

    const venta = ventas[0];

    // Obtener detalles de la venta
    const [detalles] = await pool.query<RowDataPacket[]>(
      `SELECT 
        dv.id_detalle,
        dv.id_venta,
        dv.id_articulo,
        dv.cantidad,
        dv.precio_unitario,
        dv.subtotal,
        a.nombre_articulo,
        a.descripcion
      FROM detalle_ventas dv
      INNER JOIN articulos a ON dv.id_articulo = a.id_articulo
      WHERE dv.id_venta = ?`,
      [id]
    );

    const ventaCompleta = {
      ...(venta as any),
      detalles: detalles,
    } as VentaCompleta;

    res.json(ventaCompleta);
  } catch (error) {
    console.error("Error al obtener venta:", error);
    res.status(500).json({ error: "Error al obtener venta" });
  }
});

/**
 * @swagger
 * /api/ventas:
 *   post:
 *     summary: Crear una nueva venta
 *     tags: [Ventas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_usuario
 *               - id_empresa
 *               - metodo_pago
 *               - detalles
 *             properties:
 *               id_usuario:
 *                 type: integer
 *                 example: 1
 *               id_empresa:
 *                 type: integer
 *                 example: 1
 *               metodo_pago:
 *                 type: string
 *                 enum: [efectivo, tarjeta, transferencia, otro]
 *                 example: efectivo
 *               detalles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id_articulo:
 *                       type: integer
 *                       example: 1
 *                     cantidad:
 *                       type: integer
 *                       example: 2
 *     responses:
 *       201:
 *         description: Venta creada exitosamente
 *       400:
 *         description: Error de validación o stock insuficiente
 *       500:
 *         description: Error del servidor
 */
router.post("/", async (req: Request, res: Response) => {
  const connection = await pool.getConnection();

  try {
    const { id_usuario, id_empresa, metodo_pago, detalles }: CrearVentaRequest =
      req.body;

    // Validaciones básicas
    if (
      !id_usuario ||
      !id_empresa ||
      !metodo_pago ||
      !detalles ||
      detalles.length === 0
    ) {
      return res.status(400).json({
        error: "id_usuario, id_empresa, metodo_pago y detalles son requeridos",
      });
    }

    // Iniciar transacción
    await connection.beginTransaction();

    let total = 0;

    // Validar stock y calcular total
    for (const detalle of detalles) {
      const [articulos] = await connection.query<RowDataPacket[]>(
        "SELECT id_articulo, precio, stock FROM articulos WHERE id_articulo = ? AND id_empresa = ?",
        [detalle.id_articulo, id_empresa]
      );

      if (articulos.length === 0) {
        await connection.rollback();
        return res.status(400).json({
          error: `El artículo con ID ${detalle.id_articulo} no existe o no pertenece a esta empresa`,
        });
      }

      const articulo = articulos[0];

      if (articulo.stock < detalle.cantidad) {
        await connection.rollback();
        return res.status(400).json({
          error: `Stock insuficiente para el artículo ID ${detalle.id_articulo}. Stock disponible: ${articulo.stock}`,
        });
      }

      total += articulo.precio * detalle.cantidad;
    }

    // Insertar venta
    const [resultVenta] = await connection.query<ResultSetHeader>(
      `INSERT INTO ventas (id_usuario, id_empresa, total, metodo_pago) 
       VALUES (?, ?, ?, ?)`,
      [id_usuario, id_empresa, total, metodo_pago]
    );

    const id_venta = resultVenta.insertId;

    // Insertar detalles y actualizar stock
    for (const detalle of detalles) {
      // Obtener precio actual del artículo
      const [articulos] = await connection.query<RowDataPacket[]>(
        "SELECT precio FROM articulos WHERE id_articulo = ?",
        [detalle.id_articulo]
      );

      const precio_unitario = articulos[0].precio;
      const subtotal = precio_unitario * detalle.cantidad;

      // Insertar detalle
      await connection.query<ResultSetHeader>(
        `INSERT INTO detalle_ventas (id_venta, id_articulo, cantidad, precio_unitario, subtotal) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          id_venta,
          detalle.id_articulo,
          detalle.cantidad,
          precio_unitario,
          subtotal,
        ]
      );

      // Actualizar stock
      await connection.query<ResultSetHeader>(
        "UPDATE articulos SET stock = stock - ? WHERE id_articulo = ?",
        [detalle.cantidad, detalle.id_articulo]
      );
    }

    // Confirmar transacción
    await connection.commit();

    res.status(201).json({
      message: "Venta creada exitosamente",
      ventaId: id_venta,
      total: total,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al crear venta:", error);
    res.status(500).json({ error: "Error al crear venta" });
  } finally {
    connection.release();
  }
});

/**
 * @swagger
 * /api/ventas/{id}:
 *   delete:
 *     summary: Eliminar una venta y devolver el stock
 *     tags: [Ventas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *     responses:
 *       200:
 *         description: Venta eliminada exitosamente
 *       404:
 *         description: Venta no encontrada
 *       500:
 *         description: Error del servidor
 */
router.delete("/:id", async (req: Request, res: Response) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;

    // Verificar que la venta existe
    const [ventas] = await connection.query<RowDataPacket[]>(
      "SELECT id_venta FROM ventas WHERE id_venta = ?",
      [id]
    );

    if (ventas.length === 0) {
      return res.status(404).json({ error: "Venta no encontrada" });
    }

    // Iniciar transacción
    await connection.beginTransaction();

    // Obtener detalles de la venta
    const [detalles] = await connection.query<RowDataPacket[]>(
      "SELECT id_articulo, cantidad FROM detalle_ventas WHERE id_venta = ?",
      [id]
    );

    // Devolver stock a cada artículo
    for (const detalle of detalles) {
      await connection.query<ResultSetHeader>(
        "UPDATE articulos SET stock = stock + ? WHERE id_articulo = ?",
        [detalle.cantidad, detalle.id_articulo]
      );
    }

    // Eliminar venta (los detalles se eliminan automáticamente por CASCADE)
    await connection.query<ResultSetHeader>(
      "DELETE FROM ventas WHERE id_venta = ?",
      [id]
    );

    await connection.commit();

    res.json({ message: "Venta eliminada exitosamente y stock devuelto" });
  } catch (error) {
    await connection.rollback();
    console.error("Error al eliminar venta:", error);
    res.status(500).json({ error: "Error al eliminar venta" });
  } finally {
    connection.release();
  }
});

/**
 * @swagger
 * /api/ventas/estadisticas/{id_empresa}:
 *   get:
 *     summary: Obtener estadísticas de ventas de una empresa
 *     tags: [Ventas]
 *     parameters:
 *       - in: path
 *         name: id_empresa
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la empresa
 *       - in: query
 *         name: fecha_desde
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha desde (YYYY-MM-DD)
 *       - in: query
 *         name: fecha_hasta
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha hasta (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Estadísticas de ventas
 *       500:
 *         description: Error del servidor
 */
router.get("/estadisticas/:id_empresa", async (req: Request, res: Response) => {
  try {
    const { id_empresa } = req.params;
    const { fecha_desde, fecha_hasta } = req.query;

    let whereClause = "WHERE v.id_empresa = ?";
    const params: any[] = [id_empresa];

    if (fecha_desde) {
      whereClause += " AND DATE(v.fecha_venta) >= ?";
      params.push(fecha_desde);
    }

    if (fecha_hasta) {
      whereClause += " AND DATE(v.fecha_venta) <= ?";
      params.push(fecha_hasta);
    }

    // Estadísticas generales
    const [stats] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total_ventas,
        SUM(v.total) as total_ingresos,
        AVG(v.total) as promedio_venta,
        MAX(v.total) as venta_maxima,
        MIN(v.total) as venta_minima
      FROM ventas v
      ${whereClause}`,
      params
    );

    // Top 5 artículos más vendidos
    const [topArticulos] = await pool.query<RowDataPacket[]>(
      `SELECT 
        a.id_articulo,
        a.nombre_articulo,
        SUM(dv.cantidad) as cantidad_vendida,
        SUM(dv.subtotal) as total_ingresos
      FROM detalle_ventas dv
      INNER JOIN ventas v ON dv.id_venta = v.id_venta
      INNER JOIN articulos a ON dv.id_articulo = a.id_articulo
      ${whereClause}
      GROUP BY a.id_articulo, a.nombre_articulo
      ORDER BY cantidad_vendida DESC
      LIMIT 5`,
      params
    );

    // Ventas por método de pago
    const [porMetodoPago] = await pool.query<RowDataPacket[]>(
      `SELECT 
        v.metodo_pago,
        COUNT(*) as cantidad,
        SUM(v.total) as total
      FROM ventas v
      ${whereClause}
      GROUP BY v.metodo_pago`,
      params
    );

    res.json({
      estadisticas_generales: stats[0],
      top_articulos: topArticulos,
      por_metodo_pago: porMetodoPago,
    });
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    res.status(500).json({ error: "Error al obtener estadísticas" });
  }
});

export default router;
