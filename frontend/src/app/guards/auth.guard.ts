// ============================================================
// auth.guard.ts — Guardia de autenticación de rutas
// ============================================================
// Un "guard" en Angular verifica si el usuario puede acceder a
// una ruta antes de que el componente se cargue.
//
// Este guard verifica si hay un token JWT en localStorage.
// Si SÍ hay token → deja pasar (return true).
// Si NO hay token → redirige a /login.
//
// Se usa en app.routes.ts con canActivate: [authGuard]

// inject: función moderna de Angular para obtener servicios.
// Es preferida al inyectar por constructor.
import { inject } from '@angular/core';

// CanActivateFn: tipo de Angular para guards funcionales.
// Router: servicio para navegar programáticamente.
import { CanActivateFn, Router } from '@angular/router';

// AuthService: servicio que maneja la autenticación (JWT, sesión).
import { AuthService } from '../services/auth.service';

// authGuard: función guard (no una clase). Angular la ejecuta
// cada vez que un usuario intenta navegar a una ruta protegida.
export const authGuard: CanActivateFn = () => {
  // inject(AuthService): obtiene la instancia del AuthService.
  // Se usa inject() en vez de constructor porque es un guard funcional.
  const auth = inject(AuthService);
  const router = inject(Router);

  // isAuthenticated(): verifica si hay token JWT en localStorage.
  // Si retorna true → el usuario puede acceder a la ruta.
  if (auth.isAuthenticated()) return true;

  // Si NO está autenticado → redirige a /login.
  // createUrlTree crea un objeto de navegación que Angular interpreta
  // como "navegar a /login".
  return router.createUrlTree(['/login']);
};
