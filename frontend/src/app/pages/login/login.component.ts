// ============================================================
// login.component.ts — Página de inicio de sesión
// ============================================================
// Permite al usuario iniciar sesión con email y contraseña.
// Si el login es exitoso, guarda el JWT y redirige al Home.

import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { extractErrorMessage } from '../../utils/error.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private authService = inject(AuthService);  // Para llamar a login()
  private router = inject(Router);            // Para navegar después del login

  // Variables del formulario (no son signals porque [(ngModel)] las maneja).
  email = '';
  password = '';

  // Signals para estado de UI.
  loading = signal(false);  // true mientras se envía la petición
  errorMsg = signal('');    // Mensaje de error para mostrar al usuario

  // submit: se ejecuta cuando el usuario envía el formulario.
  submit() {
    this.errorMsg.set('');

    // Validación básica antes de enviar al backend.
    if (!this.email.trim() || !this.password) {
      this.errorMsg.set('Email y contraseña son obligatorios');
      return;
    }

    this.loading.set(true);

    // authService.login: envía POST /auth/login al backend.
    // subscribe: escucha la respuesta.
    this.authService.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: () => {
        // Éxito: el token se guardó en storeSession (dentro de AuthService).
        this.loading.set(false);
        this.router.navigateByUrl('/');  // Redirige al Home
      },
      error: (err) => {
        this.loading.set(false);
        // extractErrorMessage: extrae el mensaje del backend.
        this.errorMsg.set(extractErrorMessage(err, 'No se pudo iniciar sesión'));
      },
    });
  }
}
