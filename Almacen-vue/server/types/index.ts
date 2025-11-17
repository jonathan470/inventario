// se crearon los tipos para las interfaces usadas en el proyecto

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
  // ultimas modificaciones que se hicieron
  id_articulo: number;
  nombre_articulo: string;
  descripcion?: string;
  precio: number;
  stock: number;
  id_empresa: number;
  fecha_registro: Date;
}
