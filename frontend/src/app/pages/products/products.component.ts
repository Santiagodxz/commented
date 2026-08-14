import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models/category';
import { Product } from '../../models/product';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { extractErrorMessage } from '../../utils/error.util';

interface ProductForm {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  images: string[];
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(false);
  errorMsg = signal('');
  showForm = false;
  editingId: string | null = null;
  imageUrl = '';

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

  loadProducts() {
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: (res) => {
        this.products.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudieron cargar los productos'));
        this.loading.set(false);
      },
    });
  }

  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (cats) => this.categories.set(cats),
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudieron cargar las categorías')),
    });
  }

  openNew() {
    this.editingId = null;
    this.form = {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      categoryId: '',
      images: [],
    };
    this.errorMsg.set('');
    this.showForm = true;
  }

  openEdit(p: Product) {
    this.editingId = p.id;
    this.form = {
      name: p.name,
      description: p.description ?? '',
      price: p.price,
      stock: p.stock,
      categoryId: p.categoryId,
      images: (p.images ?? []).map((i) => i.url),
    };
    this.errorMsg.set('');
    this.showForm = true;
  }

  addImage() {
    const url = this.imageUrl.trim();
    if (!url) return;
    this.form.images.push(url);
    this.imageUrl = '';
  }

  removeImage(i: number) {
    this.form.images.splice(i, 1);
  }

  save() {
    this.errorMsg.set('');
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

    const body = {
      name: this.form.name,
      description: this.form.description || undefined,
      price: Number(this.form.price),
      stock: Number(this.form.stock),
      categoryId: this.form.categoryId,
      images: this.form.images.length ? this.form.images : undefined,
    };

    const id = this.editingId;
    const req$ = id
      ? this.productService.update(id, body)
      : this.productService.create(body);

    req$.subscribe({
      next: () => {
        this.showForm = false;
        this.loadProducts();
      },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudo guardar el producto'));
      },
    });
  }

  delete(p: Product) {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return;
    this.productService.delete(p.id).subscribe({
      next: () => this.loadProducts(),
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudo eliminar')),
    });
  }

  cancel() {
    this.showForm = false;
  }
}
