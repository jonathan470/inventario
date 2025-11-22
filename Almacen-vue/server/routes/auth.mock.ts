import express, { Request, Response } from "express";

const router = express.Router();

// Datos de ejemplo en memoria
const mockUsers = [
  {
    id_usuario: 1,
    correo_corporativo: "admin@techsolutions.com",
    nombre_completo: "Admin Usuario",
    id_empresa: 1,
    nombre_empresa: "TechSolutions",
    fecha_creacion: "2024-01-15T10:30:00Z",
  },
];

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión (MOCK)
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
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { correo_corporativo, contraseña } = req.body;

    if (!correo_corporativo || !contraseña) {
      return res.status(400).json({ error: "Correo y contraseña requeridos" });
    }

    // Simulación: aceptar admin@techsolutions.com / admin123
    if (
      correo_corporativo === "admin@techsolutions.com" &&
      contraseña === "admin123"
    ) {
      return res.json({
        message: "Login exitoso",
        user: mockUsers[0],
      });
    }

    res.status(401).json({ error: "Credenciales inválidas" });
  } catch (error) {
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
});

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrar usuario (MOCK)
 *     tags: [Auth]
 */
router.post("/register", async (req: Request, res: Response) => {
  res.status(201).json({
    message: "Usuario registrado exitosamente",
    userId: 2,
  });
});

export default router;
