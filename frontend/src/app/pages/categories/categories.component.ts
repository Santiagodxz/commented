// ============================================================
// categories.component.ts — Página de administración de categorías
// ============================================================
// CRUD de categorías: listar, crear, editar, eliminar.
// Ruta protegida (requiere JWT). Mismo patrón que Products.

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category.service';
import { extractErrorMessage } from '../../utils/error.util';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})
export class CategoriesComponent implements OnInit {
  private categoryService = inject(CategoryService);

  categories = signal<Category[]>([]);
  loading = signal(false);
  errorMsg = signal('');
  showForm = false;
  editingId: string | null = null;

  // Formulario: solo nombre y descripción.
  form: { name: string; description: string } = { name: '', description: '' };

  ngOnInit() {
    this.loadAll();
  }

  // loadAll: obtiene todas las categorías del backend.
  loadAll() {
    this.loading.set(true);
    this.categoryService.getAll().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudieron cargar las categorías'));
        this.loading.set(false);
      },
    });
  }

  openNew() {
    this.editingId = null;
    this.form = { name: '', description: '' };
    this.errorMsg.set('');
    this.showForm = true;
  }

  openEdit(c: Category) {
    this.editingId = c.id;
    this.form = { name: c.name, description: c.description ?? '' };
    this.errorMsg.set('');
    this.showForm = true;
  }

  cancel() { this.showForm = false; }

  save() {
    this.errorMsg.set('');
    if (this.form.name.length < 2) {
      this.errorMsg.set('El nombre es obligatorio (mín. 2 letras)');
      return;
    }
    const body = { name: this.form.name, description: this.form.description || undefined };
    const id = this.editingId;
    const req$ = id ? this.categoryService.update(id, body) : this.categoryService.create(body);
    req$.subscribe({
      next: () => { this.showForm = false; this.loadAll(); },
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudo guardar la categoría')),
    });
  }

  delete(c: Category) {
    if (!confirm(`¿Eliminar "${c.name}"?`)) return;
    this.categoryService.delete(c.id).subscribe({
      next: () => this.loadAll(),
      error: (err) => this.errorMsg.set(extractErrorMessage(err, 'No se pudo eliminar la categoría')),
    });
  }
}
