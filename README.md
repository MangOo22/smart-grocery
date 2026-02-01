# Smart Grocery List & Price Lookup

Full-stack application: **Angular 17+** frontend, **Spring Boot 3+** (Java 21) backend, external **TheMealDB.com** API for loading food products. Admins approve items; users browse and build personal shopping lists.

## Documentation

# High-Level Design (HLD): Smart Grocery List & Price Lookup

## 1. System Overview

The application is a **Smart Grocery List & Price Lookup** system with two primary user roles (Admin and User), an external food/recipe API integration, and a relational database for approved items and user shopping lists.

---

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Browser)                                │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │              Angular 17+ SPA (Admin & User Dashboards)                 │  │
│  │  • Login • Product Search • Approved List • Pagination │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        │ HTTPS / REST
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    Spring Boot 3+ Backend (Java 21)                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Auth      │  │   Admin     │  │   User      │  │  External API       │ │
│  │   (JWT)     │  │   API       │  │   API       │  │  (TheMealDB)         │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                    Service Layer & Repository (JPA)                      ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
         │                                              │
         │                                              │ HTTP
         ▼                                              ▼
┌─────────────────────┐                    ┌─────────────────────────────────┐
│   H2 (in-memory)    │                    │   TheMealDB.com API             │
│   • users, roles    │                    │   search.php, lookup.php,       │
│   • grocery_items   │                    │   filter.php, categories.php     │
│   • shopping_lists  │                    └─────────────────────────────────┘
└─────────────────────┘
```

---

# Low-Level Design (LLD): Smart Grocery List & Price Lookup

## 1. Backend (Spring Boot 3+, Java 21)

### 1.1 Module / Package Structure

```
com.smartgrocery
├── config          # Security, CORS, WebClient
├── controller      # AuthController, AdminController, UserController
├── dto             # Request/Response DTOs
├── entity          # User, Role, GroceryItem, ShoppingListItem
├── repository      # JPA repositories
├── service         # Auth, Admin, User, MealDbClient
├── security        # JwtFilter, JwtUtil, UserDetails impl
└── exception       # Global exception handler
```

### 1.2 Entity Model

| Entity | Key Fields |
|--------|------------|
| **User** | id, username, password (encoded), email, roles (ManyToMany Role) |
| **Role** | id, name (ROLE_ADMIN, ROLE_USER) |
| **GroceryItem** | id, externalId (MealDB id), name, category, description, imageUrl, calories, brand, estimatedPrice, nutrients (JSON or embedded), approved, createdAt |
| **ShoppingListItem** | id, user (FK), groceryItem (FK), quantity, addedAt |

### 1.3 API Endpoints

**Auth**
- `POST /api/auth/login` – body: `{ "username", "password" }` → JWT + user info + role

**Admin**
- `GET /api/admin/mealdb/search?s=&c=&f=` – Proxy/search TheMealDB (s=name, c=category, f=first letter)
- `POST /api/admin/items` – Add single item (body: GroceryItem from API mapping)
- `POST /api/admin/items/bulk` – Bulk add list of items
- `DELETE /api/admin/items/{id}` – Remove approved item
- `GET /api/admin/items` – List approved items (paginated: page, size, sort)

**User**
- `GET /api/items` – Paginated approved grocery items (params: page, size, name, category)
- `GET /api/items/{id}` – Item details (calories, brand, estimated price, nutrients)
- `GET /api/user/shopping-list` – Current user’s shopping list (paginated)
- `POST /api/user/shopping-list` – Add item to list (body: groceryItemId, quantity)
- `DELETE /api/user/shopping-list/{id}` – Remove line from shopping list
- `PUT /api/user/shopping-list/{id}` – Update quantity (optional)

### 1.4 TheMealDB Mapping to GroceryItem

- **idMeal** → externalId (String)
- **strMeal** → name
- **strCategory** → category
- **strInstructions** → description (or truncated)
- **strMealThumb** → imageUrl
- **Calories / nutrients** → Not in API; derive or set default (e.g. calories from ingredient count or placeholder “N/A”); optional: store strIngredient1..20 as simple nutrients text or JSON
- **brand** → “TheMealDB” or empty
- **estimatedPrice** → Placeholder (e.g. 0 or formula based on category) until a price API is added

### 1.5 Security Flow

1. Login: validate credentials → generate JWT (include username, role in claims).
2. Every request (except login/register): `JwtAuthenticationFilter` reads `Authorization` header → validates token → sets `SecurityContext`.
3. Method security: `@PreAuthorize("hasRole('ADMIN')")` on admin endpoints; `hasRole('USER')` on user endpoints; shopping list filtered by current user id.

### 1.6 Database

- **Database**: H2 in-memory; schema auto-created by JPA (`ddl-auto: update`). For file-based H2 or another DB, configure in `application.yml`.

---

## 2. Frontend (Angular 17+)

### 2.1 Module Structure

```
app/
├── core/           # AuthGuard, AuthService, JWT interceptor, core module
├── shared/         # Pipes, pagination component, shared module
├── features/
│   ├── auth/       # Login component, login form
│   ├── admin/      # Admin dashboard, meal search, approve/remove, bulk import
│   └── user/       # User dashboard, item list, item detail, shopping list
├── app.routes.ts
├── app.config.ts
└── app.component.ts
```

### 2.2 Key Components & Routes

| Route | Component | Guard | Description |
|-------|-----------|--------|-------------|
| `/login` | LoginComponent | None | Login form; redirect admin → /admin, user → /user |
| `/admin` | AdminDashboard | AuthGuard + RoleGuard(ADMIN) | Search API, approved list, add/remove/bulk import |
| `/user` | UserDashboard | AuthGuard + RoleGuard(USER) | Approved items list (paginated), filters |
| `/user/items/:id` | ItemDetailComponent | AuthGuard | Item details (calories, brand, price, nutrients) |
| `/user/shopping-list` | ShoppingListComponent | AuthGuard | Personal list, add/remove from approved items |

### 2.3 State & HTTP

- **Auth**: Store JWT (e.g. localStorage or memory); `AuthService.login()` → save token; `HttpInterceptor` adds `Authorization` header.
- **Admin**: Services call backend `/api/admin/mealdb/search`, `/api/admin/items`, `/api/admin/items/bulk`, `DELETE /api/admin/items/{id}`.
- **User**: Services call `/api/items`, `/api/items/{id}`, `/api/user/shopping-list` (GET/POST/DELETE).
- **Pagination**: Use backend `page` and `size`; UI: page numbers or “Load more”; reuse a shared pagination component.

### 2.4 UI Behavior

- **Admin**: Search form (name, category, first letter) → table of MealDB results → checkboxes to select → “Add selected” / “Bulk import” → table of approved items with “Remove” action.
- **User**: Toolbar with search and category filter → paginated grid/list of approved items → click item → detail page → “Add to shopping list” with quantity → shopping list page shows items with remove option.

---

## 3. Sequence Examples

**Admin adds items from API**
1. Admin enters search → Frontend calls `GET /api/admin/mealdb/search?...` → Backend calls TheMealDB → returns mapped list.
2. Admin selects items → clicks “Bulk import” → Frontend `POST /api/admin/items/bulk` with selected items → Backend saves as GroceryItem (approved=true).

**User adds to shopping list**
1. User opens item detail → Frontend `GET /api/items/{id}` → Backend returns item.
2. User clicks “Add to list”, quantity 2 → Frontend `POST /api/user/shopping-list` { groceryItemId, quantity: 2 } → Backend creates ShoppingListItem for current user.

---

## 4. Configuration

- **Backend**: `application.yml` – server port (e.g. 8080), datasource, JWT secret/expiry, TheMealDB base URL.
- **Frontend**: `environment.ts` – `apiUrl: 'http://localhost:8080'` (or relative if proxied).

---


## Quick start

1. **Backend** (port 8080):
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

2. **Frontend** (port 4200):
   ```bash
   cd frontend
   npm install
   npm start
   ```

3. Open **http://localhost:4200** and log in:
   - **Admin:** `admin` / `admin123`
   - **User:** `user` / `user123`

## Tech stack

- **Frontend:** Angular 17+, TypeScript
- **Backend:** Spring Boot 3+, Java 21, Spring Security (JWT), JPA/H2
- **External API:** TheMealDB.com (search/filter meals as grocery products)

## Features

- **Admin:** Login, search TheMealDB (name/category/letter), add/remove/bulk-import approved items
- **User:** Login, paginated grocery list, search/filter, item details (calories, brand, price, nutrients), personal shopping list
