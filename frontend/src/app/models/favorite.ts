// ============================================================
// favorite.ts — Modelo de datos de un Favorito
// ============================================================
// Define la estructura de un favorito tal como la devuelve la API.
// Cada favorito vincula un usuario con un producto.

export interface Favorite {
  id: string;        // UUID del favorito
  productId: string; // UUID del producto favorito
  userId: string;    // UUID del usuario que lo marcó
  createdAt: string; // Fecha en que se agregó a favoritos
}
