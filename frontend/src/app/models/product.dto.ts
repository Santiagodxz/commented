// ============================================================
// product.dto.ts — DTOs para el endpoint /products
// ============================================================
// DTO = Data Transfer Object. Son las interfaces que definen
// qué campos se ENVÍAN al backend (no los que se reciben).
//
// CreateProductDto: lo que se envía al crear un producto (POST).
// UpdateProductDto: lo que se envía al actualizar un producto (PATCH).
// ProductListResponse: lo que responde GET /products (con paginación).

import { Product } from './product';

// CreateProductDto: campos requeridos para crear un producto.
// Los campos con ? son opcionales.
export interface CreateProductDto {
  name: string;         // Nombre (requerido)
  description?: string; // Descripción (opcional)
  price: number;        // Precio (requerido)
  stock: number;        // Stock (requerido)
  categoryId: string;   // ID de categoría (requerido)
  images?: string[];    // URLs de imágenes (opcional)
}

// UpdateProductDto: todos los campos son opcionales porque en PATCH
// solo envías lo que quieres cambiar.
export interface UpdateProductDto {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: string;
  images?: string[];
}

// ProductListResponse: lo que devuelve GET /products.
// Incluye los datos + info de paginación.
export interface ProductListResponse {
  data: Product[];    // Array de productos de esta página
  total: number;      // Total de productos en la base de datos
  page: number;       // Página actual
  limit: number;      // Cuántos productos por página
  totalPages: number; // Total de páginas
}
