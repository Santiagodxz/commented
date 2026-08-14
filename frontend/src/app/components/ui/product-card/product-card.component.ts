// ============================================================
// product-card.component.ts — Componente de tarjeta de producto
// ============================================================
// Componente reutilizable que muestra un producto en formato de tarjeta.
// Se usa en Home y en Favoritos.
// Emite un evento cuando el usuario hace clic en la tarjeta.

import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../models/product';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss'
})
export class ProductCardComponent {
  // input(): nueva forma de declarar entradas en Angular 17.1+.
  // Equivale al decorador @Input() pero es más simple.
  // El padre pasa el producto así: <app-product-card [product]="p" />
  product = input.required<Product>();

  // output(): nueva forma de declarar salidas en Angular 17.1+.
  // Emite un evento al padre cuando el usuario hace clic.
  // El padre lo escucha así: (productClick)="onProductClick($event)"
  productClick = output<string>();

  // onImageClick: emite el ID del producto al padre.
  onImageClick() {
    // .emit() envía el valor al componente padre.
    this.productClick.emit(this.product().id);
  }
}
