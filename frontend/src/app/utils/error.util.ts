// ============================================================
// error.util.ts — Función helper para extraer mensajes de error
// ============================================================
// Cuando la API NestJS devuelve un error, la respuesta tiene la forma:
//   { statusCode: 400, message: "Descripción del error", error: "Bad Request" }
// o en errores de validación:
//   { statusCode: 400, message: ["Error 1", "Error 2"], error: "Bad Request" }
//
// Esta función extrae el campo `message` y lo convierte en un string
// legible para mostrar al usuario.

// err: el objeto de error que devuelve HttpClient.
// fallback: mensaje por defecto si no se puede extraer el mensaje.
// Retorna: un string con el mensaje de error.
export function extractErrorMessage(err: any, fallback: string): string {
  // Acceder al campo message dentro de err.error (la respuesta del backend).
  const m = err?.error?.message;

  // Si message es un array de strings (errores de validación) → unirlos con coma.
  if (Array.isArray(m)) return m.join(', ');

  // Si message es un string → retornarlo. Si no existe → retornar el fallback.
  return m ?? fallback;
}
