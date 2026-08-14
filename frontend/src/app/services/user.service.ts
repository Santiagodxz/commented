// ============================================================
// user.service.ts — Servicio de perfil de usuario
// ============================================================
// Maneja la información del perfil del usuario autenticado.
// Consume /users/me del backend (requiere JWT).

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ChangePasswordDto } from '../models/user.dto';
import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private base = 'http://localhost:3000/users/me';

  // getProfile: obtiene los datos del usuario actualmente autenticado.
  // GET /users/me → retorna User.
  getProfile(): Observable<User> {
    return this.http.get<User>(this.base);
  }

  // changePassword: cambia la contraseña del usuario.
  // PATCH /users/me/password con body { currentPassword, newPassword }.
  // Errores comunes: 401 si la contraseña actual no coincide,
  // 400 si la nueva es muy corta o igual a la actual.
  changePassword(dto: ChangePasswordDto): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.base}/password`, dto);
  }
}
