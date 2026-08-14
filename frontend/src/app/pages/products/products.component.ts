// ============================================================
// products.component.ts — Página de administración de productos
// ============================================================
// Permite listar, crear, editar y eliminar productos.
// Es una ruta protegida (requiere JWT).

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models/category';
import { Product } from '../../models/product';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { extractErrorMessage } from '../../utils/error.util';

// Interface local para el formulario de producto.
// Define los campos que maneja el formulario.
interface ProductForm {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  images: string[];  // Array de URLs de imágenes
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent implements OnInit {
  // ngOnInit: lifecycle hook que se ejecuta cuando el componente se inicializa.
  // Aquí cargamos los datos iniciales.
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(false);
  errorMsg = signal('');

  // Estado del formulario modal.
  showForm = false;           // true = mostrar el modal
  editingId: string | null = null;  // null = creando, string = editando
  imageUrl = '';              // URL temporal para agregar imágenes

  // Datos del formulario.
  form: ProductForm = {
    name: '',
    description: '',
    price: 0,
    stock: 0,
    categoryId: '',
    images: [],
  };

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  // loadProducts: obtiene todos los productos del backend.
  loadProducts() {
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: (res) => {
        this.products.set(res.data);  // res.data porque incluye paginación
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudieron cargar los productos'));
        this.loading.set(false);
      },
    });
  }

  // loadCategories: obtiene las categorías para el select del formulario.
  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (cats) => this.categories.set(cats),
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudieron cargar las categorías')),
    });
  }

  // openNew: abre el modal para crear un producto nuevo.
  openNew() {
    this.editingId = null;  // null indica que es creación, no edición
    this.form = { name: '', description: '', price: 0, stock: 0, categoryId: '', images: [] };
    this.errorMsg.set('');
    this.showForm = true;
  }

  // openEdit: abre el modal para editar un producto existente.
  openEdit(p: Product) {
    this.editingId = p.id;  // Guarda el ID para saber que es edición
    this.form = {
      name: p.name,
      description: p.description ?? '',  // ?? '' convierte null a string vacío
      price: p.price,
      stock: p.stock,
      categoryId: p.categoryId,
      images: (p.images ?? []).map((i) => i.url),  // Extrae solo las URLs
    };
    this.errorMsg.set('');
    this.showForm = true;
  }

  // addImage: agrega una URL de imagen al formulario.
  addImage() {
    const url = this.imageUrl.trim();
    if (!url) return;
    this.form.images.push(url);  // Agrega al array
    this.imageUrl = '';           // Limpia el input
  }

  // removeImage: elimina una imagen del formulario por su índice.
  removeImage(i: number) {
    this.form.images.splice(i, 1);  // splice elimina 1 elemento en la posición i
  }

  // save: crea o actualiza un producto según editingId.
  save() {
    this.errorMsg.set('');

    // Validaciones del lado del cliente.
    if (this.form.name.length < 2) {
      this.errorMsg.set('El nombre es obligatorio (mín. 2 letras)');
      return;
    }
    if (this.form.price <= 0) {
      this.errorMsg.set('El precio debe ser mayor a 0');
      return;
    }
    if (this.form.stock < 0) {
      this.errorMsg.set('El stock no puede ser negativo');
      return;
    }
    if (!this.form.categoryId) {
      this.errorMsg.set('Selecciona una categoría');
      return;
    }

    // Construir el body que se envía al backend.
    const body = {
      name: this.form.name,
      description: this.form.description || undefined,  // undefined = no se envía
      price: Number(this.form.price),
      stock: Number(this.form.stock),
      categoryId: this.form.categoryId,
      images: this.form.images.length ? this.form.images : undefined,
    };

    // Si editingId tiene valor → es actualización (PATCH).
    // Si editingId es null → es creación (POST).
    const id = this.editingId;
    const req$ = id
      ? this.productService.update(id, body)
      : this.productService.create(body);

    req$.subscribe({
      next: () => {
        this.showForm = false;  // Cierra el modal
        this.loadProducts();    // Recarga la lista
      },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudo guardar el producto'));
      },
    });
  }

  // delete: elimina un producto después de confirmar.
  delete(p: Product) {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return;  // Ventana de confirmación
    this.productService.delete(p.id).subscribe({
      next: () => this.loadProducts(),  // Recarga la lista
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudo eliminar')),
    });
  }

  // cancel: cierra el modal sin guardar.
  cancel() {
    this.showForm = false;
  }
}
