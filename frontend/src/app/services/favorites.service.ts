// ============================================================
// favorites.service.ts — Servicio de favoritos
// ============================================================
// Maneja los productos favoritos del usuario autenticado.
// Todos los endpoints de favoritos requieren JWT.

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Favorite } from '../models/favorite';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private http = inject(HttpClient);
  private base = 'http://localhost:3000/favorites';

  // getAll: obtiene los productos favoritos del usuario.
  // El backend devuelve Product[] (no Favorite[]) directamente.
  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.base);
  }

  // add: marca un producto como favorito.
  // POST /favorites/:productId
  // Retorna el Favorite creado. 409 si ya estaba en favoritos.
  add(productId: string): Observable<Favorite> {
    return this.http.post<Favorite>(`${this.base}/${productId}`, {});
  }

  // remove: quita un producto de favoritos.
  // DELETE /favorites/:productId
  // 204 si OK, 404 si no estaba en favoritos.
  remove(productId: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${productId}`);
  }
}
