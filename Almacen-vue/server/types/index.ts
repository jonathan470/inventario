// en resumen este archivo define varios tipos TypeScript utilizados en el servidor, incluyendo tipos para empresas, usuarios, autenticación, artículos, ventas y detalles de ventas. Estos tipos ayudan a garantizar la seguridad de tipos y la claridad en el código del servidor.

// server/types/index.ts

// Tipo para una empresa
export interface Empresa {
  id_empresa: number;
  nombre_empresa: string;
  fecha_registro: Date;
}

// Tipo para un usuario
export interface Usuario {
  id_usuario: number;
  correo_corporativo: string;
  nombre_completo: string;
  contraseña: string;
  id_empresa: number;
  fecha_creacion: Date;
}

// Tipo para un usuario sin la contraseña
export interface UsuarioSinPassword extends Omit<Usuario, "contraseña"> {
  nombre_empresa?: string;
}

// Tipos para las solicitudes y respuestas de autenticación
export interface LoginRequest {
  correo_corporativo: string;
  contraseña: string;
}

// Tipo para la solicitud de registro
export interface RegisterRequest {
  correo_corporativo: string;
  nombre_completo: string;
  contraseña: string;
  id_empresa: number;
}

// Tipo para la respuesta de login
export interface LoginResponse {
  message: string;
  user: UsuarioSinPassword;
  token?: string;
}

// Tipo para la respuesta de registro
export interface RegisterResponse {
  message: string;
  userId: number;
}

// Tipo para respuestas de error
export interface ErrorResponse {
  error: string;
  details?: string;
}

// Tipos para ResultSetHeader de mysql2
export interface MysqlResultSetHeader {
  affectedRows: number;
  insertId: number;
  warningStatus: number;
}

// Tipo para articulo
export interface Articulo {
  id_articulo: number;
  nombre_articulo: string;
  descripcion?: string;
  precio: number;
  stock: number;
  id_empresa: number;
  fecha_registro: Date;
}

// Tipo para venta (sin estado y notas)
export interface Venta {
  id_venta: number;
  id_usuario: number;
  id_empresa: number;
  fecha_venta: Date;
  total: number;
  metodo_pago: "efectivo" | "tarjeta" | "transferencia" | "otro";
}

// Tipo para detalle de venta
export interface DetalleVenta {
  id_detalle: number;
  id_venta: number;
  id_articulo: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

// Tipo para crear una venta
export interface CrearVentaRequest {
  id_usuario: number;
  id_empresa: number;
  metodo_pago: "efectivo" | "tarjeta" | "transferencia" | "otro";
  detalles: {
    id_articulo: number;
    cantidad: number;
  }[];
}

// Tipo para venta completa con detalles
export interface VentaCompleta extends Venta {
  usuario_nombre?: string;
  empresa_nombre?: string;
  detalles?: DetalleVentaCompleto[];
}

// Tipo para detalle con info del artículo
export interface DetalleVentaCompleto extends DetalleVenta {
  nombre_articulo?: string;
  descripcion?: string;
}
