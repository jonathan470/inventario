// en resumen este codigo define las rutas y controladores para la autenticación de usuarios en una API RESTful utilizando Express y MySQL. Incluye operaciones para registrar nuevos usuarios, iniciar sesión y verificar la disponibilidad de correos electrónicos. Además, utiliza Swagger para documentar las rutas de la API. Lo cual es esencial para manejar la seguridad y el acceso de los usuarios en una aplicación web.

// server/routes/auth.ts
import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "../config/db.js";
import {
  LoginRequest,
  RegisterRequest,
  Usuario,
  UsuarioSinPassword,
  LoginResponse,
  RegisterResponse,
} from "../types/index.js";

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Usuario registrado exitosamente
 *                 userId:
 *                   type: integer
 *                   example: 1
 *       400:
 *         description: Error de validación o usuario ya existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error del servidor
 */
router.post("/register", async (req: Request, res: Response) => {
  try {
    const {
      correo_corporativo,
      nombre_completo,
      contraseña,
      id_empresa,
    }: RegisterRequest = req.body;

    // Validaciones
    if (!correo_corporativo || !nombre_completo || !contraseña || !id_empresa) {
      return res.status(400).json({ error: "Todos los campos son requeridos" });
    }

    // Validar formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo_corporativo)) {
      return res.status(400).json({ error: "Formato de correo inválido" });
    }

    // Validar longitud de contraseña
    if (contraseña.length < 6) {
      return res
        .status(400)
        .json({ error: "La contraseña debe tener al menos 6 caracteres" });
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

    // Verificar si el correo ya existe
    const [existingUsers] = await pool.query<RowDataPacket[]>(
      "SELECT id_usuario FROM Usuarios WHERE correo_corporativo = ?",
      [correo_corporativo]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(contraseña, 10);

    // Insertar usuario
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO usuarios (correo_corporativo, nombre_completo, contraseña, id_empresa) VALUES (?, ?, ?, ?)",
      [correo_corporativo, nombre_completo, hashedPassword, id_empresa]
    );

    const response: RegisterResponse = {
      message: "Usuario registrado exitosamente",
      userId: result.insertId,
    };

    res.status(201).json(response);
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ error: "Error al registrar usuario" });
  }
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Login exitoso
 *                 user:
 *                   $ref: '#/components/schemas/Usuario'
 *       401:
 *         description: Credenciales inválidas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error del servidor
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { correo_corporativo, contraseña }: LoginRequest = req.body;

    // Validaciones
    if (!correo_corporativo || !contraseña) {
      return res
        .status(400)
        .json({ error: "Correo y contraseña son requeridos" });
    }

    // Buscar usuario con información de la empresa
    const [users] = await pool.query<RowDataPacket[]>(
      `SELECT 
        u.id_usuario,
        u.correo_corporativo,
        u.nombre_completo,
        u.contraseña,
        u.id_empresa,
        u.fecha_creacion,
        e.nombre_empresa
      FROM usuarios u
      INNER JOIN empresas e ON u.id_empresa = e.id_empresa
      WHERE u.correo_corporativo = ?`,
      [correo_corporativo]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const user = users[0] as Usuario & { nombre_empresa: string };

    // Verificar contraseña
    const validPassword = await bcrypt.compare(contraseña, user.contraseña);

    if (!validPassword) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // Preparar respuesta sin la contraseña
    const userResponse: UsuarioSinPassword = {
      id_usuario: user.id_usuario,
      correo_corporativo: user.correo_corporativo,
      nombre_completo: user.nombre_completo,
      id_empresa: user.id_empresa,
      fecha_creacion: user.fecha_creacion,
      nombre_empresa: user.nombre_empresa,
    };

    const response: LoginResponse = {
      message: "Login exitoso",
      user: userResponse,
    };

    res.json(response);
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
});

/**
 * @swagger
 * /api/auth/verify:
 *   get:
 *     summary: Verificar si un correo está disponible
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: correo
 *         required: true
 *         schema:
 *           type: string
 *         description: Correo corporativo a verificar
 *     responses:
 *       200:
 *         description: Estado del correo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 disponible:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Parámetro faltante
 */
router.get("/verify", async (req: Request, res: Response) => {
  try {
    const { correo } = req.query;

    if (!correo) {
      return res.status(400).json({ error: "Correo es requerido" });
    }

    const [users] = await pool.query<RowDataPacket[]>(
      "SELECT id_usuario FROM usuarios WHERE correo_corporativo = ?",
      [correo]
    );

    res.json({ disponible: users.length === 0 });
  } catch (error) {
    console.error("Error verificando correo:", error);
    res.status(500).json({ error: "Error al verificar correo" });
  }
});

export default router;
