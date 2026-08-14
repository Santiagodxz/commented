// ============================================================
// product.service.ts — Servicio de productos
// ============================================================
// Encapsula todas las llamadas HTTP al endpoint /products.
// Los componentes NUNCA hacen peticiones HTTP directamente,
// siempre llaman a este servicio.

// HttpClient: para hacer peticiones HTTP.
// HttpParams: para construir query strings (?search=...&page=1).
import { HttpClient, HttpParams } from '@angular/common/http';

// inject: obtiene HttpClient sin usar constructor.
import { Injectable, inject } from '@angular/core';

// Observable: tipo de retorno de las peticiones HTTP.
import { Observable } from 'rxjs';

// DTOs y modelos necesarios.
import {
  CreateProductDto,
  ProductListResponse,
  UpdateProductDto,
} from '../models/product.dto';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);  // Servicio HTTP
  private base = 'http://localhost:3000/products';  // URL base del endpoint

  // getAll: obtiene la lista de productos.
  // Parámetros opcionales: búsqueda, categoría, página, límite.
  // Retorna ProductListResponse que incluye data + paginación.
  getAll(
    search?: string,      // Texto de búsqueda (filtra por nombre/descripción)
    categoryId?: string,  // ID de categoría para filtrar
    page = 1,             // Página actual (default: 1)
    limit = 10,           // Productos por página (default: 10)
  ): Observable<ProductListResponse> {
    // HttpParams: construye los parámetros de la URL.
    // Ejemplo: /products?page=1&limit=10&search=camisa
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (search) params = params.set('search', search);
    if (categoryId) params = params.set('categoryId', categoryId);

    // http.get: hace una petición GET al backend.
    // El tipo <ProductListResponse> le dice a TypeScript qué forma tiene la respuesta.
    return this.http.get<ProductListResponse>(this.base, { params });
  }

  // getOne: obtiene un solo producto por su ID.
  // Ejemplo: GET /products/abc123
  getOne(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  // create: crea un nuevo producto.
  // Ejemplo: POST /products con body { name, price, ... }
  create(dto: CreateProductDto): Observable<Product> {
    return this.http.post<Product>(this.base, dto);
  }

  // update: actualiza un producto existente.
  // PATCH solo envía los campos que cambiaste (no todos).
  update(id: string, dto: UpdateProductDto): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/${id}`, dto);
  }

  // delete: elimina un producto.
  // DELETE no devuelve body, por eso el tipo es void.
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
