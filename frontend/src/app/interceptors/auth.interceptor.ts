// ============================================================
// auth.interceptor.ts — Interceptador de autenticación HTTP
// ============================================================
// Un "interceptor" en Angular se ejecuta en CADA petición HTTP
// antes de que se envíe al servidor. Sirve para:
//   1. Agregar el header Authorization: Bearer <token> automáticamente.
//   2. Manejar errores 401 (token expirado/inválido).
//
// Así los servicios NO tienen que escribir el header manualmente.

// HttpErrorResponse: tipo de Angular para errores HTTP.
// HttpInterceptorFn: tipo de Angular para interceptores funcionales.
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';

// inject: para obtener servicios dentro del interceptor.
import { inject } from '@angular/core';

// Router: para redirigir al login cuando hay error 401.
import { Router } from '@angular/router';

// catchError: operador de RxJS para capturar errores del Observable.
// throwError: crea un Observable que emite un error.
import { catchError, throwError } from 'rxjs';

// AuthService: para obtener el token y limpiar la sesión.
import { AuthService } from '../services/auth.service';

// authInterceptor: función interceptor que Angular ejecuta en cada petición.
// req: la petición HTTP original.
// next: función para pasar la petición al siguiente interceptor o al backend.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Obtener el token JWT del localStorage.
  const token = auth.getToken();

  // Si hay token → clonar la petición y agregar el header Authorization.
  // Si NO hay token → enviar la petición original sin modificar.
  // req.clone() crea una copia porque las peticiones son inmutables.
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  // Enviar la petición (con o sin header) y manejar errores.
  // pipe() encadena operadores de RxJS.
  return next(authReq).pipe(
    // catchError: si el backend responde con error, ejecuta esta función.
    catchError((err: HttpErrorResponse) => {
      // Si el error es 401 (Unauthorized) → el token expiró o es inválido.
      if (err.status === 401) {
        // Limpiar el token y usuario del localStorage.
        auth.clearSession();
        // Redirigir al login.
        router.navigate(['/login']);
      }
      // Re-lanzar el error para que otros componentes lo manejen también.
      return throwError(() => err);
    }),
  );
};
