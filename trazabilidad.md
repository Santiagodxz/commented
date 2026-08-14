# Trazabilidad — Cambios realizados

Registro auditado del trabajo hecho en cada issue, con qué se hizo, dónde y por qué. Lo escriben y mantienen los integrantes del equipo para tener memoria de las decisiones y poder responder rápido cuando un cambio toca algo que ya estaba hecho.

**Convención de entrada:** cada cambio tiene el mismo formato — *qué*, *dónde*, *por qué* — y referencia la PR que lo mergeó. Mantener entradas cortas y concretas.

---

## Issue #9 — Crear página Home

- **Día:** Lunes
- **Rama:** `feat/issue-9-home` (la versión inicial `feat/issue-9-home-page` quedó obsoleta por force-push de develop)
- **PR mergeada:** [#52](https://github.com/Team-Centinela/angular_project/pull/52) (cerrada) + re-aplicada en #56 → mergeada en `8ec1b64 chore: apply review feedback to ProductCard and Home`
- **Issue:** [#9](https://github.com/Team-Centinela/angular_project/issues/9)

### Qué
Página principal `HomeComponent` con: grid de productos, barra de búsqueda, filtro por categorías, indicador de carga, estado vacío, ruta `''` registrada en `app.routes.ts`.

### Dónde

| Archivo | Rol |
|---|---|
| `frontend/src/app/pages/home/home.component.ts` | Standalone, signals para `products` y computed para `filteredProducts` |
| `frontend/src/app/pages/home/home.component.html` | `@for`, `@if`, `[ngModel]+(ngModelChange)` |
| `frontend/src/app/pages/home/home.component.scss` | Grid responsive + estilos de filtros |
| `frontend/src/app/app.routes.ts` | Ruta `''` → `HomeComponent` |

### Por qué
- **Mocks hardcodeados** porque la conexión real a la API es la issue #23 (martes, depende del service #25). Poner la llamada ahora significaba crear también el service fuera de turno.
- **`signal` + `computed`** (no `get` recálculado en cada change detection) — agregado tras el review que detectó que `computed` no trackeaba propiedades planas.
- **`@Input`/`@Output` clásico** en ProductCard (no signals) por familiaridad.
- **Botón accesible** en ProductCard tras el review (no `<article>` clickeable).
- **`currency:'COP':'symbol-narrow':'1.0-0'`** alineado con la página de Products CRUD.

---

## Issue #10 — Crear componente `ProductCard`

- **Día:** Lunes
- **Rama:** `feat/issue-10-product-card` (versión final integrada en `feat/apply-review-feedback`)
- **PR mergeada:** [#50](https://github.com/Team-Centinela/angular_project/pull/50) (cerrada) + consolidada en #56 → mergeada en `8ec1b64`
- **Issue:** [#10](https://github.com/Team-Centinela/angular_project/issues/10)

### Qué
Componente standalone `ProductCardComponent` reutilizable: input `@Input() product`, output `@Output() productClick: EventEmitter<string>`. Muestra imagen/placeholder, nombre, categoría, precio.

### Dónde

| Archivo | Rol |
|---|---|
| `frontend/src/app/components/ui/product-card/product-card.component.ts` | `@Input()`, `@Output()`, `onClick()` |
| `frontend/src/app/components/ui/product-card/product-card.component.html` | `<button type="button">` con `@if` para imagen |
| `frontend/src/app/components/ui/product-card/product-card.component.scss` | Estilos con `&:focus-visible` para a11y |

### Por qué
- **Standalone + `inputs/outputs` clásico** por simplicidad para principiantes.
- **`<button type="button">`** (no `<article (click)>`) tras review: foco por teclado, detectable por screen reader.
- **`CommonModule` ya provee `CurrencyPipe`** — no hace falta import extra.
- **`@if (product.images && product.images.length > 0)`** con placeholder — el modelo permite imágenes vacías.

---

## Bug fix #56 — `searchText`/`selectedCategory` no eran signals

- **PR:** [#56](https://github.com/Team-Centinela/angular_project/pull/56) — últimos commits después del review
- **Merge:** `8ec1b64 chore: apply review feedback to ProductCard and Home`

### Qué
El reviewer detectó que `computed()` no recompilaba al tipear porque leía `searchText`/`selectedCategory` como **propiedades planas**, no como signals.

### Fix
- `searchText: string = ''` → `readonly searchText = signal('')`
- `selectedCategory: string = ''` → `readonly selectedCategory = signal('')`
- `[(ngModel)]="searchText"` → `[ngModel]="searchText()"` + `(ngModelChange)="searchText.set($event)"`
- Quitados `name="search"` / `name="category"` (innecesarios fuera de `<form>`).

### Por qué `signal('')` y no `model('')`
`model()` está pensado para two-way binding entre componentes (`[(childProp)]`); mezclarlo con `[(ngModel)]` dentro del mismo template no es 100% estándar. El patrón `[ngModel] + (ngModelChange)` es explícito y siempre funciona.

---

## Issue #60 — Integrar `<app-product-card>` en Home

- **Día:** Lunes
- **Rama:** `feat/issue-60-integrate-product-card`
- **PR:** [#64](https://github.com/Team-Centinela/angular_project/pull/64)
- **Issue:** [#60](https://github.com/Team-Centinela/angular_project/issues/60)

### Qué
Refactor de Home para usar `ProductCardComponent` en vez del `<article class="card">` inline. Elimina la duplicación de estilos de card que quedaba entre los dos archivos.

### Dónde

| Archivo | Cambio |
|---|---|
| `frontend/src/app/pages/home/home.component.ts` | Importa `ProductCardComponent`, lo agrega a `imports`, define `onProductClick(id)` |
| `frontend/src/app/pages/home/home.component.html` | `@for` renderiza `<app-product-card [product]="p" (productClick)="onProductClick($event)">` |
| `frontend/src/app/pages/home/home.component.scss` | Quita estilos `.card` (muertos: ya no se renderizan acá) |

### Por qué
- **Cierra el follow-up obligatorio del reviewer de #56** — sin esto, quedaban dos estilos de card coexistiendo.
- **`onProductClick` con `console.log`** porque `/products/:id` no existe todavía (issue #27, miércoles). Una línea de reemplazo cuando se cree el detalle.
- **`@for` mantiene `track p.id`** — el signal `filteredProducts` devuelve el array nuevo, Angular trackea por id para reusar nodos DOM.

---

## Refactor a "nivel básico" para sustentación

- **Día:** Jueves
- **Rama:** `refactor/basic-level-simplification` (propuesta)
- **PR:** pendiente
- **Motivación:** revisión de alineación con `gistfile1.md`, `backend/FRONTEND_GUIDE.md` y `backend/README.md` más pedido explícito del equipo de "nivel muy básico, sin funciones complejas o cosas difíciles de sustentar ante el profesor".

### Qué

1. **Bug fix:** `onProductClick` en Home solo hacía `console.log` — ahora navega a `/products/:id` (antes la card no llevaba a ningún lado).
2. **Ruta alineada al spec:** `app.routes.ts` cambia de `/product/:id` a `/products/:id` (coincide con `gistfile1.md` línea 80 y la tabla de endpoints del README raíz).
3. **Paginación borrada de Products:** `currentPage` / `pageSize` / `totalPages` / `goFirst-Prev-Next-Last` removidos. El spec dice *"No es necesario implementar paginación"*.
4. **`effect()` + debounce quitado de Home:** reemplazado por `onSearchChange` + `onCategoryChange` directos. Más fácil de explicar.
5. **`BehaviorSubject` → `signal<boolean>`** en `AuthService`. `isAuth()` reemplaza al `isAuthenticated$` + `async pipe`. Sin `BehaviorSubject` ni `asObservable`.
6. **`takeUntilDestroyed()` quitado** de todos los `.subscribe()` de pages. Las pages viven poco; las subscripciones se limpian con la página.
7. **`input()` / `output()` signal-based → `@Input` / `@Output`** en `product-card`, `search-bar`, `loading`. Sintaxis clásica, más familiar para principiantes.
8. **`safe-return-url` util + lógica `returnUrl`** borrada del guard, interceptor y login. Ahora después de login siempre se va a `/`, y un 401 siempre redirige a `/login` sin query params.
9. **`finalize()` quitado del logout.** El clear de sesión se hace en el `next`/`error` del componente Navbar.
10. **8 archivos `.gitkeep` huérfanos** borrados (pages y components ya implementados).
11. **Warnings de `?.` innecesarios** corregidos (`category` no es nullable en el modelo → `category.name`).
12. **`@if/@else if` con alias `as p`** reescrito a `product()!.name` porque Angular 18 no soporta alias en `@else if`.

### Dónde

| Archivo | Cambio |
|---|---|
| `frontend/src/app/app.routes.ts` | ruta `/products/:id` |
| `frontend/src/app/pages/home/home.component.ts` | navegar al detalle; sin `effect`/`setTimeout`; sin `takeUntilDestroyed` |
| `frontend/src/app/pages/home/home.component.html` | handler `onSearchChange` / `onCategoryChange` |
| `frontend/src/app/pages/products/products.component.ts` / `.html` | sin paginación |
| `frontend/src/app/pages/product-detail/product-detail.component.ts` / `.html` | sin `takeUntilDestroyed`; `product()!` en vez de alias |
| `frontend/src/app/pages/login/login.component.ts` | sin `returnUrl`, sin `takeUntilDestroyed` |
| `frontend/src/app/pages/register/register.component.ts` | sin `takeUntilDestroyed` |
| `frontend/src/app/pages/favorites/favorites.component.ts` | sin `takeUntilDestroyed` |
| `frontend/src/app/pages/categories/categories.component.ts` | sin `takeUntilDestroyed` |
| `frontend/src/app/pages/profile/profile.component.ts` | sin `takeUntilDestroyed` |
| `frontend/src/app/services/auth.service.ts` | `signal<boolean>` `isAuth`; `logout()` sin `finalize` |
| `frontend/src/app/components/layout/navbar/navbar.component.ts` / `.html` | getter `isAuthenticated` / `userName`; `clearSession` desde el componente |
| `frontend/src/app/components/layout/sidebar/sidebar.component.ts` / `.html` | getter `isAuthenticated` |
| `frontend/src/app/components/ui/product-card/product-card.component.ts` | `@Input` / `@Output` |
| `frontend/src/app/components/ui/search-bar/search-bar.component.ts` / `.html` | `@Input` / `@Output` |
| `frontend/src/app/components/ui/loading/loading.component.ts` / `.html` | `@Input` |
| `frontend/src/app/guards/auth.guard.ts` | sin `safeReturnUrl`, sin `queryParams` |
| `frontend/src/app/interceptors/auth.interceptor.ts` | sin `NO_REDIRECT_ON_401`, sin `queryParams` |
| `frontend/src/app/utils/safe-return-url.util.ts` | **borrado** |
| `frontend/src/app/pages/*/.gitkeep` (×7) | **borrados** |
| `frontend/src/app/components/ui/product-card/.gitkeep` | **borrado** |

### Por qué

- **Paginación borrada:** el spec es explícito ("no es necesario"). Reducir ~100 líneas y 4 botones/estado que nadie pregunta en la sustentación.
- **`effect()` + debounce borrado:** un `effect()` con `setTimeout` + `onCleanup` mezcla 3 conceptos (signals, life-cycle, closures). Para principiantes es difícil de defender. Lo reemplazamos por llamadas síncronas en los handlers.
- **`BehaviorSubject` quitado:** expone tres formas de consultar la misma cosa (`isAuthenticated$`, `isAuthenticated()`, `hasToken()`). Con un `signal<boolean>` basta uno.
- **`takeUntilDestroyed` quitado:** los `.subscribe()` de pages ocurren una vez por vida de la page; no hay riesgo real de leak para una demo. Y elimina imports de `rxjs-interop`.
- **`input()`/`output()` → `@Input`/`@Output`:** menos conceptos que aprender; el template sigue siendo igual (`[product]="p"`).
- **`returnUrl` borrado:** agregado de seguridad que el spec no pide. Volvemos a "después de login vas al home" y listo.
- **`BehaviorSubject` + `Observable` + `async pipe` en navbar:** había tres formas de leer auth. Ahora solo el `signal()`.
- **Resultado de build:** `npm run build` exit 0; `npm run lint` "All files pass linting". Bundle 400 kB, lazy chunks por página.

---

## Flujo de demo sugerido (sustentación viernes)

Orden recomendado para mostrar todo el flujo del spec en 10-12 minutos. Asume backend corriendo en `:3000` y frontend en `:4200`.

### 1. Arranque
1. `cd backend && npm run start:dev` → API en `http://localhost:3000`
2. `cd frontend && npm start` → Web en `http://localhost:4200`
3. Mostrar Swagger en `http://localhost:3000/api/docs` y decir "acá está toda la API probada en vivo".

### 2. Home (público)
1. Abrir `http://localhost:4200/` → ven el grid de productos.
2. Tipear en la barra de búsqueda → filtrado en vivo.
3. Elegir una categoría → filtrado combinado.
4. Click en una card → navega a `/products/:id` (detalle).

### 3. Detalle (público)
1. La pantalla muestra nombre, descripción, precio, stock, categoría, galería de imágenes.
2. Sin login, **no** aparecen los botones de favoritos.

### 4. Registro
1. Navbar → **Registrarse**.
2. Completar nombre, email, password (mín. 6), confirmar.
3. Al enviar, se llama `POST /auth/register`, se guarda el JWT y se redirige al Home.
4. La Navbar ahora muestra: Favoritos, Perfil, Productos, Categorías, **Cerrar sesión**.

### 5. Rutas protegidas (AuthGuard)
1. Si no estuvieras logueado, intentar entrar a `/products` → el guard te manda a `/login`.
2. Probar manualmente: logout primero, luego en la barra de direcciones escribir `http://localhost:4200/profile` → redirige a `/login`.

### 6. Productos (CRUD protegido)
1. Navbar → **Productos**.
2. Listado en tabla.
3. **Crear:** "+ Nuevo producto" → nombre, descripción, precio, stock, categoría, imágenes (URLs) → Guardar.
4. **Editar:** botón Editar en una fila → modal con datos → Guardar.
5. **Eliminar:** botón Eliminar → confirmar → desaparece.

### 7. Categorías (CRUD protegido)
1. Navbar → **Categorías**.
2. Crear, editar, eliminar categorías (mismo patrón).

### 8. Favoritos
1. En el detalle de un producto → **Agregar a favoritos** (`POST /favorites/:id`).
2. Navbar → **Favoritos** → ve el producto listado (reusa `ProductCard`).
3. **Quitar de favoritos** → desaparece.

### 9. Perfil
1. Navbar → **Perfil** → ve nombre, email, fecha de registro (pipe `date`).
2. Cambiar contraseña con la contraseña actual y la nueva (mín. 6, distinta a la actual).
3. Mensaje de éxito del backend.

### 10. HTTP Interceptor (401)
1. Abrir DevTools → Application → Local Storage → borrar `accessToken`.
2. Hacer cualquier acción → el backend responde 401 → el interceptor limpia sesión y redirige a `/login`.

### 11. Logout
1. Navbar → **Cerrar sesión** → llama `POST /auth/logout`, borra token local, redirige al Home.
2. La Navbar vuelve a mostrar Iniciar Sesión / Registrarse.

### Mapa pieza-por-pieza (para preguntas)

Si el profesor pregunta "¿qué hace cada parte?", explicar en orden:

```
Usuario → click en link
   ↓
Angular Router (app.routes.ts)  →  decide qué componente renderizar
   ↓
Auth Guard (auth.guard.ts)       →  si la ruta es privada, ¿hay JWT?
   ↓ (sí)
Componente (pages/*)             →  pagina renderizada, pide datos
   ↓
Service (services/*.ts)          →  hace la llamada HTTP
   ↓
HttpInterceptor (auth.interceptor.ts) →  agrega "Authorization: Bearer <token>"
   ↓
HttpClient                       →  sale hacia la API
   ↓
NestJS (backend)                 →  valida JWT, responde 200/4xx/5xx
   ↓
Response vuelve por el interceptor → si es 401, limpia sesión y va a /login
   ↓
Service recibe la respuesta (Observable.subscribe)
   ↓
Componente actualiza signal() → UI re-renderiza
```

Los conceptos del spec demostrados:

- **Pages** (Home, Login, Register, Products, Categories, Favorites, Profile, ProductDetail) ✅
- **Components** (Navbar, Sidebar, Footer, ProductCard, Loading, SearchBar) ✅
- **Data Binding** (property, event, two-way `ngModel`, interpolación) ✅
- **Control Flow** (`@if`, `@for` con `track`) ✅
- **Pipes** (`currency` en productos, `date` en perfil) ✅
- **DI moderna** (`inject()` en todos los services) ✅
- **Services** (AuthService, ProductService, CategoryService, FavoritesService, UserService) ✅
- **Routing** + **Lazy Loading** (`loadComponent`) ✅
- **Auth Guard** + **HTTP Interceptor** ✅
- **Manejo de errores 400/401/404/409** vía `extractErrorMessage` ✅

---

## Convenciones (para que cada entrada se vea igual)

- *Qué:* bullets cortos, máximo 4-5 puntos
- *Dónde:* tabla con `archivo → rol del cambio`
- *Por qué:* las decisiones de diseño que no están en el commit message — por qué mock, por qué signal, por qué este formato de pipe, etc.

Cada PR que toque un comportamiento nuevo debería agregar una entrada acá en el mismo PR (o como commit aparte). Las PRs que sólo tocan estilo o refactor sin cambio de comportamiento pueden obviarse.
