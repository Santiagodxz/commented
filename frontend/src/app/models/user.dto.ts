// ============================================================
// user.dto.ts — DTOs para /users/me
// ============================================================
// ChangePasswordDto: lo que se envía al backend para cambiar
// la contraseña del usuario autenticado (PATCH /users/me/password).

export interface ChangePasswordDto {
  currentPassword: string;  // Contraseña actual (para verificar identidad)
  newPassword: string;      // Nueva contraseña (mín. 6 caracteres)
}
