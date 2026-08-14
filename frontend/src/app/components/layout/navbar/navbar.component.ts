// ============================================================
// navbar.component.ts — Componente de barra de navegación
// ============================================================
// Barra superior que aparece en todas las páginas.
// Muestra enlaces de navegación, botón de búsqueda y botones
// de sesión (login/registro o perfil/salir).

import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  // inject(): obtiene el AuthService para verificar si el usuario está autenticado.
  private authService = inject(AuthService);

  // isAuthenticated: getter que retorna true si hay sesión activa.
  // Se usa en el template para mostrar/ocultar botones.
  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  // currentUser: obtiene el objeto User del usuario logueado (o null).
  get currentUser() {
    return this.authService.getUser();
  }

  // logout: cierra la sesión y recarga la página.
  logout() {
    this.authService.logout();  // Limpia el JWT del localStorage
    // window.location.href = '/': recarga la página en la ruta raíz.
    // Se usa en vez de router.navigate porque es más rápido y simple para cerrar sesión.
    window.location.href = '/';
  }
}
