// ============================================================
// home.component.ts — Página principal (Home)
// ============================================================
// Muestra el listado de productos con búsqueda y filtro por categoría.
// Es la primera página que ve el usuario al abrir la app.

import { Component, inject, signal } from '@angular/core';

// CommonModule: directivas comunes de Angular (@if, @for, pipes).
import { CommonModule } from '@angular/common';

// FormsModule: habilita [(ngModel)] para formularios template-driven.
import { FormsModule } from '@angular/forms';

// Router: para navegar programáticamente (ir a otra página).
import { Router } from '@angular/router';

// Modelos de datos.
import { Product } from '../../models/product';
import { Category } from '../../models/category';

// Services: encapsulan las llamadas HTTP al backend.
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';

// Componentes reutilizables que se usan en la plantilla.
import { ProductCardComponent } from '../../components/ui/product-card/product-card.component';
import { LoadingComponent } from '../../components/ui/loading/loading.component';
import { SearchBarComponent } from '../../components/ui/search-bar/search-bar.component';

// Función helper para extraer mensajes de error del backend.
import { extractErrorMessage } from '../../utils/error.util';

@Component({
  selector: 'app-home',
  standalone: true,
  // imports: componentes que este componente usa en su template.
  imports: [CommonModule, FormsModule, ProductCardComponent, LoadingComponent, SearchBarComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  // inject(): forma moderna de obtener servicios en Angular.
  // Equivale a usar constructor(private http: ProductService).
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);

  // signal<T>(): variable reactiva. Cuando cambias su valor con .set(),
  // Angular actualiza automáticamente la parte del template que la usa.
  readonly searchText = signal('');       // Texto de búsqueda actual
  readonly selectedCategory = signal(''); // ID de categoría seleccionada
  readonly categories = signal<Category[]>([]); // Lista de categorías
  readonly products = signal<Product[]>([]);    // Lista de productos
  readonly loading = signal(false);       // true mientras carga datos
  readonly errorMessage = signal<string | null>(null); // Mensaje de error

  // constructor(): se ejecuta cuando Angular crea el componente.
  // Aquí cargamos categorías y productos iniciales.
  constructor() {
    this.loadCategories();
    this.loadProducts('', '');
  }

  // onSearchChange: se ejecuta cuando el usuario escribe en la barra de búsqueda.
  // Actualiza el texto y recarga los productos con el nuevo filtro.
  onSearchChange(value: string): void {
    this.searchText.set(value);  // .set() cambia el valor del signal
    this.loadProducts(value, this.selectedCategory());
  }

  // onCategoryChange: se ejecuta cuando el usuario selecciona una categoría.
  onCategoryChange(value: string): void {
    this.selectedCategory.set(value);
    this.loadProducts(this.searchText(), value);
  }

  // onProductClick: se ejecuta cuando el usuario hace clic en un producto.
  // Navega a la página de detalle del producto.
  onProductClick(id: string): void {
    // navigateByUrl: navega a una URL específica.
    this.router.navigate(['/products', id]);
  }

  // loadCategories: obtiene todas las categorías del backend.
  private loadCategories(): void {
    // subscribe: "escucha" el Observable. Cuando el backend responda,
    // ejecuta next (éxito) o error (fallo).
    this.categoryService.getAll().subscribe({
      next: (cats) => this.categories.set(cats),  // Guarda las categorías
      error: (err) => {
        this.errorMessage.set(extractErrorMessage(err, 'No se pudieron cargar las categorías'));
        this.categories.set([]);  // Lista vacía si hay error
      }
    });
  }

  // loadProducts: obtiene productos del backend con filtros opcionales.
  private loadProducts(search: string, categoryId: string): void {
    this.loading.set(true);   // Muestra spinner de carga
    this.errorMessage.set(null); // Limpia errores anteriores

    // getAll: hace GET /products?search=...&categoryId=...
    // Los parámetros undefined se ignoran (no se envían al backend).
    this.productService.getAll(search || undefined, categoryId || undefined).subscribe({
      next: (response) => {
        this.products.set(response.data); // .data porque la respuesta incluye paginación
        this.loading.set(false);          // Oculta spinner
      },
      error: (err) => {
        this.errorMessage.set(extractErrorMessage(err, 'No se pudieron cargar los productos. Intenta de nuevo.'));
        this.products.set([]);
        this.loading.set(false);
      }
    });
  }
}
