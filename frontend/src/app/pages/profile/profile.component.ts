// ============================================================
// profile.component.ts — Página de perfil de usuario
// ============================================================
// Muestra los datos del usuario y permite cambiar la contraseña.
// Ruta protegida (requiere JWT).

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';
import { extractErrorMessage } from '../../utils/error.util';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private userService = inject(UserService);

  user = signal<User | null>(null);  // null mientras carga
  loading = signal(false);
  errorMsg = signal('');
  successMsg = signal('');  // Mensaje de éxito al cambiar contraseña

  // Campos del formulario de cambio de contraseña.
  currentPassword = '';
  newPassword = '';
  newPassword2 = '';  // Confirmación

  ngOnInit() { this.load(); }

  // load: obtiene los datos del perfil del usuario.
  load() {
    this.loading.set(true);
    this.errorMsg.set('');
    this.userService.getProfile().subscribe({
      next: (u) => { this.user.set(u); this.loading.set(false); },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudo cargar el perfil'));
        this.loading.set(false);
      },
    });
  }

  // changePassword: valida y envía el cambio de contraseña.
  changePassword() {
    this.errorMsg.set('');
    this.successMsg.set('');

    if (this.currentPassword.length === 0) {
      this.errorMsg.set('Ingresa tu contraseña actual');
      return;
    }
    if (this.newPassword.length < 6) {
      this.errorMsg.set('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (this.newPassword !== this.newPassword2) {
      this.errorMsg.set('Las contraseñas nuevas no coinciden');
      return;
    }
    if (this.currentPassword === this.newPassword) {
      this.errorMsg.set('La nueva contraseña debe ser diferente a la actual');
      return;
    }

    this.userService.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
    }).subscribe({
      next: (r) => {
        this.successMsg.set(r.message);
        // Limpiar los campos del formulario.
        this.currentPassword = '';
        this.newPassword = '';
        this.newPassword2 = '';
      },
      error: (err) => {
        this.errorMsg.set(extractErrorMessage(err, 'No se pudo cambiar la contraseña'));
      },
    });
  }
}
