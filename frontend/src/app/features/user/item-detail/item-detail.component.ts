import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, GroceryItemDto } from '../../../core/services/api.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <a routerLink="/user">← Back to list</a>
    <div class="card" *ngIf="item">
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
        <img [src]="item.imageUrl" alt="" *ngIf="item.imageUrl" style="max-width: 300px; border-radius: 8px;" />
        <div style="flex: 1; min-width: 200px;">
          <h1>{{ item.name }}</h1>
          <p><strong>Category:</strong> {{ item.category || '—' }}</p>
          <p><strong>Brand:</strong> {{ item.brand || '—' }}</p>
          <p><strong>Calories:</strong> {{ item.calories != null ? item.calories : 'N/A' }}</p>
          <p><strong>Estimated price:</strong> {{ item.estimatedPrice != null ? (item.estimatedPrice | number) + ' €' : 'N/A' }}</p>
          <p><strong>Nutrients / Ingredients:</strong></p>
          <p style="white-space: pre-wrap;">{{ item.nutrients || 'N/A' }}</p>
          <div class="form-group" style="margin-top: 1rem;">
            <label>Quantity</label>
            <input type="number" [(ngModel)]="quantity" min="1" style="width: 80px;" />
          </div>
          <button class="btn btn-primary" (click)="addToList()" [disabled]="adding">Add to shopping list</button>
          <span class="error-msg" *ngIf="error">{{ error }}</span>
          <span *ngIf="success">Added to list.</span>
        </div>
      </div>
      <div *ngIf="item.description" style="margin-top: 1rem;">
        <strong>Description:</strong>
        <p style="white-space: pre-wrap;">{{ item.description }}</p>
      </div>
    </div>
    <p *ngIf="!item && !loading">Item not found.</p>
  `,
})
export class ItemDetailComponent implements OnInit {
  item: GroceryItemDto | null = null;
  quantity = 1;
  adding = false;
  error = '';
  success = false;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loading = true;
      this.api.getItemById(+id).subscribe({
        next: (i) => (this.item = i),
        complete: () => (this.loading = false),
      });
    }
  }

  addToList() {
    if (!this.item?.id) return;
    this.error = '';
    this.success = false;
    this.adding = true;
    this.api.addToShoppingList({ groceryItemId: this.item.id, quantity: this.quantity }).subscribe({
      next: () => (this.success = true),
      error: (e) => (this.error = e.error?.error || 'Failed'),
      complete: () => (this.adding = false),
    });
  }
}
