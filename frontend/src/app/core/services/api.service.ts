import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GroceryItemDto {
  id?: number;
  externalId: string;
  name: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  calories?: number;
  brand?: string;
  estimatedPrice?: number;
  nutrients?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ShoppingListItemDto {
  id: number;
  groceryItem: GroceryItemDto;
  quantity: number;
  addedAt: string;
}

export interface AddToShoppingListRequest {
  groceryItemId: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Admin - MealDB search
  searchMealDb(params: { s?: string; c?: string; f?: string }): Observable<GroceryItemDto[]> {
    let httpParams = new HttpParams();
    if (params.s) httpParams = httpParams.set('s', params.s);
    if (params.c) httpParams = httpParams.set('c', params.c);
    if (params.f) httpParams = httpParams.set('f', params.f);
    return this.http.get<GroceryItemDto[]>(`${this.base}/api/admin/mealdb/search`, { params: httpParams });
  }

  // Admin - add single item
  addItem(item: GroceryItemDto): Observable<GroceryItemDto> {
    return this.http.post<GroceryItemDto>(`${this.base}/api/admin/items`, item);
  }

  // Admin - bulk add
  bulkAddItems(items: GroceryItemDto[]): Observable<GroceryItemDto[]> {
    return this.http.post<GroceryItemDto[]>(`${this.base}/api/admin/items/bulk`, items);
  }

  // Admin - remove item
  removeItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/api/admin/items/${id}`);
  }

  // Admin - list approved items (paginated)
  getAdminItems(page: number, size: number, sortBy = 'name'): Observable<PageResponse<GroceryItemDto>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sortBy', sortBy);
    return this.http.get<PageResponse<GroceryItemDto>>(`${this.base}/api/admin/items`, { params });
  }

  // User - list approved items (paginated, filter)
  getItems(page: number, size: number, name?: string, category?: string): Observable<PageResponse<GroceryItemDto>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (name) params = params.set('name', name);
    if (category) params = params.set('category', category);
    return this.http.get<PageResponse<GroceryItemDto>>(`${this.base}/api/items`, { params });
  }

  // User - item by id
  getItemById(id: number): Observable<GroceryItemDto> {
    return this.http.get<GroceryItemDto>(`${this.base}/api/items/${id}`);
  }

  // User - add to shopping list
  addToShoppingList(req: AddToShoppingListRequest): Observable<ShoppingListItemDto> {
    return this.http.post<ShoppingListItemDto>(`${this.base}/api/user/shopping-list`, req);
  }

  // User - get shopping list
  getShoppingList(page: number, size: number): Observable<PageResponse<ShoppingListItemDto>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<ShoppingListItemDto>>(`${this.base}/api/user/shopping-list`, { params });
  }

  // User - update quantity (returns updated item or null if removed when qty became 0)
  updateShoppingListQuantity(id: number, quantity: number): Observable<ShoppingListItemDto | null> {
    return this.http.put<ShoppingListItemDto | null>(`${this.base}/api/user/shopping-list/${id}`, { quantity });
  }

  // User - remove from shopping list
  removeFromShoppingList(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/api/user/shopping-list/${id}`);
  }
}
