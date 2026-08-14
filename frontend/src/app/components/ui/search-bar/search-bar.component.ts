// ============================================================
// search-bar.component.ts — Componente de barra de búsqueda
// ============================================================
// Input de texto para buscar productos.
// Emite el texto de búsqueda al componente padre cada vez que cambia.

import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss'
})
export class SearchBarComponent {
  // input<string>(): valor actual del input de búsqueda.
  // El padre lo pasa así: [value]="searchText()"
  value = input<string>('');

  // output<string>(): emite el texto de búsqueda al padre.
  // El padre lo escucha así: (search)="onSearchChange($event)"
  search = output<string>();

  // onInput: se ejecuta cada vez que el usuario escribe.
  // Emite el nuevo valor al componente padre.
  onInput(event: Event) {
    // (event.target as HTMLInputElement).value: accede al valor del input.
    // Se necesita el 'as HTMLInputElement' porque TypeScript no sabe
    // que event.target es un input por defecto.
    this.search.emit((event.target as HTMLInputElement).value);
  }
}
