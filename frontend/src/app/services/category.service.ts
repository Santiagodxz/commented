// ============================================================
// category.service.ts — Servicio de categorías
// ============================================================
// Encapsula las llamadas HTTP al endpoint /categories.
// Mismo patrón que ProductService pero para categorías.

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../models/category.dto';
import { Category } from '../models/category';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private base = 'http://localhost:3000/categories';

  // getAll: obtiene todas las categorías (público, no necesita JWT).
  getAll(): Observable<Category[]> {
    return this.http.get<Category[]>(this.base);
  }

  // getOne: obtiene una categoría por ID.
  getOne(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.base}/${id}`);
  }

  // create: crea una nueva categoría (requiere JWT).
  create(dto: CreateCategoryDto): Observable<Category> {
    return this.http.post<Category>(this.base, dto);
  }

  // update: actualiza una categoría (requiere JWT).
  update(id: string, dto: UpdateCategoryDto): Observable<Category> {
    return this.http.patch<Category>(`${this.base}/${id}`, dto);
  }

  // delete: elimina una categoría (requiere JWT).
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
