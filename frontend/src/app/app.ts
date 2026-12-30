import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';

import { Product } from './product';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly onlyInStock = signal(false);
  protected readonly products = httpResource<Product[]>(() =>
    this.onlyInStock() ? '/api/products?inStock=true' : '/api/products',
  );
  protected readonly search = signal('');
  protected readonly matchingProducts = computed(() => {
    const text = this.search().toLowerCase();
    const loaded = this.products.hasValue() ? this.products.value() : [];
    return loaded.filter((product) => product.name.toLowerCase().includes(text));
  });
}
