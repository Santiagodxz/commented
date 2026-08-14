// ============================================================
// loading.component.ts — Componente de indicador de carga
// ============================================================
// Spinner simple que se muestra mientras se cargan datos.
// Acepta un mensaje personalizado.

import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.scss'
})
export class LoadingComponent {
  // input<string>(): entrada de tipo string con valor por defecto.
  // Si el padre no pasa 'message', se usa "Cargando...".
  // Uso en template: <app-loading message="Cargando productos..."></app-loading>
  message = input<string>('Cargando...');
}
