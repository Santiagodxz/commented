// ============================================================
// register.component.ts — Página de registro
// ============================================================
// Permite al usuario crear una cuenta nueva con nombre, email
// y contraseña. Valida que las contraseñas coincidan y tengan
// mínimo 6 caracteres.

import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { extractErrorMessage } from '../../utils/error.util';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Campos del formulario.
  name = '';
  email = '';
  password = '';
  passwordConfirm = '';  // Confirmación de contraseña

  loading = signal(false);
  errorMsg = signal('');

  // submit: valida los campos y envía POST /auth/register.
  submit() {
    this.errorMsg.set('');

    // Validación: todos los campos requeridos.
    if (!this.name.trim() || !this.email.trim() || !this.password) {
      this.errorMsg.set('Todos los campos son obligatorios');
      return;
    }
    // Validación: contraseña mínima de 6 caracteres.
    if (this.password.length < 6) {
      this.errorMsg.set('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    // Validación: contraseñas coinciden.
    if (this.password !== this.passwordConfirm) {
      this.errorMsg.set('Las contraseñas no coinciden');
      return;
    }

    this.loading.set(true);
    this.authService.register({
      name: this.name.trim(),
      email: this.email.trim(),
      password: this.password,
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/');  // Éxito → Home
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(extractErrorMessage(err, 'No se pudo registrar el usuario'));
      },
    });
  }
}
