// ============================================================
// category.dto.ts — DTOs para el endpoint /categories
// ============================================================
// CreateCategoryDto: lo que se envía al crear una categoría (POST).
// UpdateCategoryDto: lo que se envía al actualizar (PATCH).

export interface CreateCategoryDto {
  name: string;         // Nombre (requerido)
  description?: string; // Descripción (opcional)
}

export interface UpdateCategoryDto {
  name?: string;        // Todos opcionales en PATCH
  description?: string;
}
