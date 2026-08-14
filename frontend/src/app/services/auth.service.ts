// ============================================================
// auth.service.ts — Servicio de autenticación
// ============================================================
// Este servicio maneja TODO lo relacionado con la sesión del usuario:
// login, register, logout, guardar/borrar el JWT, y verificar
// si el usuario está autenticado.
//
// Los servicios en Angular son clases que encapsulan lógica
// reutilizable. Se inyectan en los componentes con inject().

// HttpClient: servicio de Angular para hacer peticiones HTTP.
import { HttpClient } from '@angular/common/http';

// Injectable: decorator que le dice a Angular que este servicio
// se puede inyectar en otros componentes/servicios.
// inject: función para obtener servicios (forma moderna).
// signal: forma reactiva de guardar datos que cambian.
import { Injectable, inject, signal } from '@angular/core';

// Observable: tipo de retorno de las peticiones HTTP.
// tap: operador de RxJS que ejecuta un efecto secundario
// cuando el Observable emite un valor (sin modificar el valor).
import { Observable, tap } from 'rxjs';

// User: interfaz del modelo de usuario.
import { User } from '../models/user';

// LoginDto: forma del body que se envía al hacer login.
interface LoginDto {
  email: string;
  password: string;
}

// RegisterDto: forma del body que se envía al registrar.
interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

// AuthResponse: forma de la respuesta del backend al login/register.
export interface AuthResponse {
  accessToken: string;  // El token JWT
  user: User;           // Los datos del usuario
}

// LogoutResponse: forma de la respuesta al cerrar sesión.
export interface LogoutResponse {
  message: string;
}

// providedIn: 'root': significa que Angular crea UNA sola instancia
// de este servicio para toda la aplicación (singleton).
// Así todos los componentes que lo inyectan comparten el mismo servicio.
@Injectable({ providedIn: 'root' })
export class AuthService {
  // inject(HttpClient): obtiene el servicio HTTP para hacer peticiones.
  private readonly http = inject(HttpClient);

  // base: URL del backend para las rutas de autenticación.
  private readonly base = 'http://localhost:3000/auth';

  // Claves para guardar datos en localStorage.
  private readonly tokenKey = 'accessToken';
  private readonly userKey = 'authUser';

  // signal<boolean>: variable reactiva que guarda si el usuario
  // está autenticado. Cuando cambia, Angular actualiza la pantalla
  // automáticamente en los componentes que la usan.
  // Se inicializa verificando si ya hay token guardado.
  readonly isAuth = signal<boolean>(this.hasToken());

  // login: envía email y contraseña al backend.
  // Retorna un Observable<AuthResponse> que el componente subscribe.
  login(credentials: LoginDto): Observable<AuthResponse> {
    // pipe(tap(...)): cuando la respuesta llega, ejecuta storeSession
    // para guardar el token y usuario en localStorage.
    return this.http.post<AuthResponse>(`${this.base}/login`, credentials).pipe(
      tap((response) => this.storeSession(response)),
    );
  }

  // register: envía nombre, email y contraseña al backend.
  register(data: RegisterDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/register`, data).pipe(
      tap((response) => this.storeSession(response)),
    );
  }

  // logout: llama al backend para registrar el cierre de sesión.
  // Como JWT es stateless, el backend no "invalida" el token.
  // El frontend es quien borra el token localmente.
  logout(): Observable<LogoutResponse> {
    return this.http.post<LogoutResponse>(`${this.base}/logout`, {});
  }

  // getToken: obtiene el JWT del localStorage.
  // Retorna null si no hay token.
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // getUser: obtiene el objeto usuario del localStorage.
  // Como se guardó como JSON, hay que parsearlo con JSON.parse().
  getUser(): User | null {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) as User : null;
  }

  // isAuthenticated: verifica si hay token (no si es válido, solo si existe).
  isAuthenticated(): boolean {
    return this.hasToken();
  }

  // clearSession: borra el token y usuario del localStorage.
  // Se llama al hacer logout o cuando el interceptor detecta un 401.
  clearSession(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.isAuth.set(false);  // Actualiza el signal → Angular refresca la UI
  }

  // hasToken: función privada que verifica si existe un token.
  private hasToken(): boolean {
    return Boolean(localStorage.getItem(this.tokenKey));
  }

  // storeSession: guarda el token y usuario en localStorage.
  // Se ejecuta después de login/register exitoso.
  private storeSession(response: AuthResponse): void {
    localStorage.setItem(this.tokenKey, response.accessToken);
    localStorage.setItem(this.userKey, JSON.stringify(response.user));
    this.isAuth.set(true);  // Marca como autenticado → navbar muestra links
  }
}
