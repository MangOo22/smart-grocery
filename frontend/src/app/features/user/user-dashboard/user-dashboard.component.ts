import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService, GroceryItemDto, PageResponse } from '../../../core/services/api.service';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <h1>Grocery List</h1>

    <div class="card">
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: flex-end;">
        <div class="form-group">
          <label>Search by name</label>
          <input type="text" [(ngModel)]="nameFilter" placeholder="Name" (keyup.enter)="loadItems(0)" />
        </div>
        <div class="form-group">
          <label>Category</label>
          <input type="text" [(ngModel)]="categoryFilter" placeholder="Category" (keyup.enter)="loadItems(0)" />
        </div>
        <button class="btn btn-primary" (click)="loadItems(0)">Search / Filter</button>
      </div>
    </div>

    <div class="grid" *ngIf="items.length > 0">
      <div class="item-card" *ngFor="let item of items">
        <img [src]="item.imageUrl" alt="" *ngIf="item.imageUrl" />
        <div class="body">
          <h3><a [routerLink]="['/user/items', item.id]">{{ item.name }}</a></h3>
          <p class="meta">{{ item.category }} · {{ item.estimatedPrice != null ? (item.estimatedPrice | number) + ' €' : '—' }}</p>
          <a [routerLink]="['/user/items', item.id]" class="btn btn-primary">View details</a>
        </div>
      </div>
    </div>

    <div class="pagination" *ngIf="totalPages > 1">
      <button (click)="loadItems(page - 1)" [disabled]="page === 0">Prev</button>
      <span>Page {{ page + 1 }} of {{ totalPages }}</span>
      <button (click)="loadItems(page + 1)" [disabled]="page >= totalPages - 1">Next</button>
    </div>

    <p *ngIf="items.length === 0 && !loading">No items. Ask admin to add approved products.</p>
  `,
})
export class UserDashboardComponent implements OnInit {
  items: GroceryItemDto[] = [];
  nameFilter = '';
  categoryFilter = '';
  page = 0;
  size = 12;
  totalPages = 0;
  loading = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadItems(0);
  }

  loadItems(p: number) {
    this.page = p;
    this.loading = true;
    this.api
      .getItems(this.page, this.size, this.nameFilter || undefined, this.categoryFilter || undefined)
      .subscribe({
        next: (res: PageResponse<GroceryItemDto>) => {
          this.items = res.content;
          this.totalPages = res.totalPages;
        },
        complete: () => (this.loading = false),
      });
  }
}
