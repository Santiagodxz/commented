// ============================================================
// favorites.component.ts — Página de favoritos
// ============================================================
// Muestra los productos que el usuario marcó como favoritos.
// Reutiliza el componente ProductCard para mostrar cada producto.
// Ruta protegida (requiere JWT).

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ProductCardComponent } from '../../components/ui/product-card/product-card.component';
import { Product } from '../../models/product';
import { FavoritesService } from '../../services/favorites.service';
import { extractErrorMessage } from '../../utils/error.util';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
})
export class FavoritesComponent implements OnInit {
  private favoritesService = inject(FavoritesService);

  favorites = signal<Product[]>([]);
  loading = signal(false);
  errorMsg = signal('');

  ngOnInit() { this.load(); }

  // load: obtiene los favoritos del usuario.
  load() {
    this.loading.set(true);
    this.favoritesService.getAll().subscribe({
      next: (list) => { this.favorites.set(list); this.loading.set(false); },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudieron cargar los favoritos'));
        this.loading.set(false);
      },
    });
  }

  // quitar: elimina un producto de favoritos y recarga la lista.
  quitar(p: Product) {
    this.favoritesService.remove(p.id).subscribe({
      next: () => this.load(),
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudo quitar de favoritos')),
    });
  }
}
