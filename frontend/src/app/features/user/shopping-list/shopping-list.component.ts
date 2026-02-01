import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, ShoppingListItemDto, PageResponse } from '../../../core/services/api.service';

@Component({
  selector: 'app-shopping-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styles: [`
    .qty-controls { display: inline-flex; align-items: center; gap: 0.25rem; }
    .qty-btn { min-width: 2rem; padding: 0.25rem 0.5rem; font-weight: bold; }
    .qty-value { min-width: 1.5rem; text-align: center; display: inline-block; }
  `],
  template: `
    <h1>My Shopping List</h1>
    <a routerLink="/user">← Back to grocery list</a>

    <div class="card" *ngIf="items.length > 0">
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Item</th>
            <th>Category</th>
            <th>Qty</th>
            <th>Est. price</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of items">
            <td><img [src]="row.groceryItem?.imageUrl" alt="" style="width: 50px; height: 50px; object-fit: cover;" *ngIf="row.groceryItem?.imageUrl" /></td>
            <td><a [routerLink]="['/user/items', row.groceryItem?.id]">{{ row.groceryItem?.name }}</a></td>
            <td>{{ row.groceryItem?.category }}</td>
            <td>
              <span class="qty-controls">
                <button type="button" class="btn btn-secondary qty-btn" (click)="decrease(row)" [disabled]="updatingId === row.id" title="Decrease">−</button>
                <span class="qty-value">{{ row.quantity }}</span>
                <button type="button" class="btn btn-secondary qty-btn" (click)="increase(row)" [disabled]="updatingId === row.id" title="Increase">+</button>
              </span>
            </td>
            <td>{{ (row.groceryItem?.estimatedPrice ?? 0) > 0 ? ((row.groceryItem?.estimatedPrice ?? 0) * row.quantity | number) + ' €' : '—' }}</td>
            <td><button class="btn btn-danger" (click)="remove(row)">Remove</button></td>
          </tr>
        </tbody>
      </table>
      <div class="pagination">
        <button (click)="load(page - 1)" [disabled]="page === 0">Prev</button>
        <span>Page {{ page + 1 }} of {{ totalPages || 1 }}</span>
        <button (click)="load(page + 1)" [disabled]="page >= totalPages - 1">Next</button>
      </div>
    </div>

    <p *ngIf="items.length === 0 && !loading">Your shopping list is empty. Add items from the grocery list.</p>
  `,
})
export class ShoppingListComponent implements OnInit {
  items: ShoppingListItemDto[] = [];
  page = 0;
  size = 20;
  totalPages = 0;
  loading = false;
  updatingId: number | null = null;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.load(0);
  }

  load(p: number) {
    this.page = p;
    this.loading = true;
    this.api.getShoppingList(this.page, this.size).subscribe({
      next: (res: PageResponse<ShoppingListItemDto>) => {
        this.items = res.content;
        this.totalPages = res.totalPages;
      },
      complete: () => (this.loading = false),
    });
  }

  increase(row: ShoppingListItemDto) {
    this.updatingId = row.id;
    this.api.updateShoppingListQuantity(row.id, row.quantity + 1).subscribe({
      next: (dto) => {
        if (dto) {
          const idx = this.items.findIndex((i) => i.id === row.id);
          if (idx >= 0) this.items[idx] = dto;
        } else {
          this.load(this.page);
        }
      },
      error: () => this.load(this.page),
      complete: () => (this.updatingId = null),
    });
  }

  decrease(row: ShoppingListItemDto) {
    this.updatingId = row.id;
    const newQty = row.quantity - 1;
    this.api.updateShoppingListQuantity(row.id, newQty).subscribe({
      next: (dto) => {
        if (dto) {
          const idx = this.items.findIndex((i) => i.id === row.id);
          if (idx >= 0) this.items[idx] = dto;
        } else {
          this.load(this.page);
        }
      },
      error: () => this.load(this.page),
      complete: () => (this.updatingId = null),
    });
  }

  remove(row: ShoppingListItemDto) {
    this.api.removeFromShoppingList(row.id).subscribe({
      next: () => this.load(this.page),
    });
  }
}
