// ============================================================
// product-detail.component.ts — Página de detalle de producto
// ============================================================
// Muestra la información completa de un producto: nombre,
// descripción, precio, stock, categoría e imágenes.
// Si el usuario está autenticado, puede agregar/quitar favoritos.

import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { FavoritesService } from '../../services/favorites.service';
import { Product } from '../../models/product';
import { extractErrorMessage } from '../../utils/error.util';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  // ActivatedRoute: servicio que da acceso a los parámetros de la URL.
  // Por ejemplo, /products/abc123 → paramMap.get('id') retorna 'abc123'.
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private favoritesService = inject(FavoritesService);

  product = signal<Product | null>(null);
  loading = signal(false);
  errorMsg = signal('');
  message = signal('');  // Mensaje de éxito (ej: "Agregado a favoritos")

  ngOnInit() {
    // snapshot.paramMap.get('id'): obtiene el ID de la URL.
    // Es un string como 'abc123-uuid'.
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProduct(id);
    }
  }

  // isAuthenticated: getter que verifica si el usuario tiene sesión.
  // Se usa en el template para mostrar/ocultar botones de favoritos.
  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  loadProduct(id: string) {
    this.loading.set(true);
    this.productService.getOne(id).subscribe({
      next: (p) => { this.product.set(p); this.loading.set(false); },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'Producto no encontrado'));
        this.loading.set(false);
      }
    });
  }

  // addToFavorite: agrega el producto actual a favoritos.
  addToFavorite() {
    const p = this.product();
    if (!p) return;
    this.errorMsg.set('');
    this.message.set('');
    this.favoritesService.add(p.id).subscribe({
      next: () => this.message.set('Agregado a favoritos'),
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudo agregar a favoritos')),
    });
  }

  // removeFromFavorite: quita el producto de favoritos.
  removeFromFavorite() {
    const p = this.product();
    if (!p) return;
    this.errorMsg.set('');
    this.message.set('');
    this.favoritesService.remove(p.id).subscribe({
      next: () => this.message.set('Removido de favoritos'),
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudo quitar de favoritos')),
    });
  }
}
