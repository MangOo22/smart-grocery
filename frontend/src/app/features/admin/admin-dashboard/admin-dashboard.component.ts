import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, GroceryItemDto, PageResponse } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Admin Dashboard</h1>

    <div class="card">
      <h2>Load products from TheMealDB</h2>
      <p>Search by name, filter by category, or list by first letter.</p>
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: flex-end;">
        <div class="form-group">
          <label>Search by name</label>
          <input type="text" [(ngModel)]="searchName" placeholder="e.g. chicken" />
        </div>
        <div class="form-group">
          <label>Category</label>
          <input type="text" [(ngModel)]="searchCategory" placeholder="e.g. Beef" />
        </div>
        <div class="form-group">
          <label>First letter</label>
          <input type="text" [(ngModel)]="searchLetter" maxlength="1" placeholder="a" style="width: 4rem;" />
        </div>
        <button class="btn btn-primary" (click)="searchApi()" [disabled]="searching">Search</button>
      </div>
      <p class="error-msg" *ngIf="searchError">{{ searchError }}</p>

      <div *ngIf="apiResults.length > 0" style="margin-top: 1rem;">
        <h3>Results (select items to add)</h3>
        <table>
          <thead>
            <tr>
              <th><input type="checkbox" [checked]="allSelected" (change)="toggleAll()" /></th>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of apiResults">
              <td><input type="checkbox" [checked]="isSelected(item)" (change)="toggleSelect(item)" /></td>
              <td><img [src]="item.imageUrl" alt="" style="width: 50px; height: 50px; object-fit: cover;" *ngIf="item.imageUrl" /></td>
              <td>{{ item.name }}</td>
              <td>{{ item.category }}</td>
              <td><button class="btn btn-primary btn-sm" (click)="addOne(item)">Add one</button></td>
            </tr>
          </tbody>
        </table>
        <button class="btn btn-primary" (click)="bulkAdd()" [disabled]="selected.length === 0 || adding">Bulk import selected ({{ selected.length }})</button>
        <span class="error-msg" *ngIf="addError">{{ addError }}</span>
        <span *ngIf="addSuccess">Added {{ addSuccess }} item(s).</span>
      </div>
    </div>

    <div class="card">
      <h2>Approved items in database</h2>
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Category</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let item of approvedItems">
            <td><img [src]="item.imageUrl" alt="" style="width: 50px; height: 50px; object-fit: cover;" *ngIf="item.imageUrl" /></td>
            <td>{{ item.name }}</td>
            <td>{{ item.category }}</td>
            <td><button class="btn btn-danger" (click)="remove(item)">Remove</button></td>
          </tr>
        </tbody>
      </table>
      <div class="pagination">
        <button (click)="loadApproved(approvedPage - 1)" [disabled]="approvedPage === 0">Prev</button>
        <span>Page {{ approvedPage + 1 }} of {{ approvedTotalPages || 1 }}</span>
        <button (click)="loadApproved(approvedPage + 1)" [disabled]="approvedPage >= (approvedTotalPages - 1)">Next</button>
      </div>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  searchName = '';
  searchCategory = '';
  searchLetter = '';
  searching = false;
  searchError = '';
  apiResults: GroceryItemDto[] = [];
  selected: GroceryItemDto[] = [];
  adding = false;
  addError = '';
  addSuccess: number | null = null;

  approvedItems: GroceryItemDto[] = [];
  approvedPage = 0;
  approvedSize = 10;
  approvedTotalPages = 0;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadApproved(0);
  }

  searchApi() {
    this.searchError = '';
    this.apiResults = [];
    this.selected = [];
    this.addSuccess = null;
    this.searching = true;
    this.api
      .searchMealDb({
        s: this.searchName || undefined,
        c: this.searchCategory || undefined,
        f: this.searchLetter || undefined,
      })
      .subscribe({
        next: (items) => {
          this.apiResults = items || [];
          if (this.apiResults.length === 0) this.searchError = 'No results. Try different criteria.';
        },
        error: () => {
          this.searchError = 'Search failed';
        },
        complete: () => (this.searching = false),
      });
  }

  get allSelected(): boolean {
    return this.apiResults.length > 0 && this.selected.length === this.apiResults.length;
  }

  toggleAll() {
    if (this.allSelected) this.selected = [];
    else this.selected = [...this.apiResults];
  }

  isSelected(item: GroceryItemDto): boolean {
    return this.selected.some((s) => s.externalId === item.externalId);
  }

  toggleSelect(item: GroceryItemDto) {
    const idx = this.selected.findIndex((s) => s.externalId === item.externalId);
    if (idx >= 0) this.selected.splice(idx, 1);
    else this.selected.push(item);
  }

  addOne(item: GroceryItemDto) {
    this.addError = '';
    this.addSuccess = null;
    this.api.addItem(this.ensureDto(item)).subscribe({
      next: () => {
        this.addSuccess = 1;
        this.loadApproved(this.approvedPage);
      },
      error: (e) => (this.addError = e.error?.error || 'Add failed'),
    });
  }

  bulkAdd() {
    if (this.selected.length === 0) return;
    this.addError = '';
    this.addSuccess = null;
    this.adding = true;
    const items = this.selected.map((s) => this.ensureDto(s));
    this.api.bulkAddItems(items).subscribe({
      next: (added) => {
        this.addSuccess = added.length;
        this.selected = [];
        this.loadApproved(this.approvedPage);
      },
      error: (e) => (this.addError = e.error?.error || 'Bulk add failed'),
      complete: () => (this.adding = false),
    });
  }

  private ensureDto(item: GroceryItemDto): GroceryItemDto {
    return {
      externalId: item.externalId,
      name: item.name,
      category: item.category,
      description: item.description,
      imageUrl: item.imageUrl,
      calories: item.calories,
      brand: item.brand ?? 'TheMealDB',
      estimatedPrice: item.estimatedPrice ?? 0,
      nutrients: item.nutrients,
    };
  }

  loadApproved(page: number) {
    this.approvedPage = page;
    this.api.getAdminItems(page, this.approvedSize).subscribe({
      next: (res: PageResponse<GroceryItemDto>) => {
        this.approvedItems = res.content;
        this.approvedTotalPages = res.totalPages;
      },
    });
  }

  remove(item: GroceryItemDto) {
    if (!item.id) return;
    if (!confirm('Remove this item from approved list?')) return;
    this.api.removeItem(item.id).subscribe({
      next: () => this.loadApproved(this.approvedPage),
    });
  }
}
