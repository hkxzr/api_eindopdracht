# API Eindopdracht - Tafel Reservering Systeem

## 1. EISEN EN WENSEN

### Functionele Eisen
- **RESTful API** voor restaurant tafel reserveringen
- **User Management** (klanten registratie, login, profiel)
- **Restaurant Management** (restaurants beheren)
- **Table Management** (tafels en capaciteit beheer)
- **Reservation System** (reserveringen maken, wijzigen, annuleren)
- **Authentication & Authorization** (JWT tokens)
- **Time Slot Management** (beschikbare tijden)
- **Data validatie** op alle inputs
- **Error handling** met duidelijke responses
- **Email notificaties** voor reservering confirmatie

### Technische Eisen
- **Laravel 11** framework
- **SQLite** database (voor development)
- **RESTful API** design patterns
- **JSON** responses
- **HTTP status codes** correct gebruikt
- **Middleware** voor authentication en autorisatie
- **Request validation** voor alle inputs
- **Automated testing** (Unit & Feature tests)
- **Logging** van reservering acties
- **Rate limiting** voor API beveiliging

### Wensen (Nice to have)
- **API versioning** (/api/v1/)
- **Pagination** voor grote datasets
- **Search & filtering** (restaurant naam, locatie, datum)
- **Restaurant foto uploads**
- **QR code** voor reservering check-in
- **Waiting list** functionaliteit
- **Reviews & ratings** systeem
- **API documentation** met Swagger/OpenAPI
- **Real-time** beschikbaarheid updates

## 2. ENDPOINTS ONTWERP

### Authentication Endpoints
```
POST   /api/auth/register     - Klant registreren
POST   /api/auth/login        - Inloggen
POST   /api/auth/logout       - Uitloggen
GET    /api/auth/user         - Huidige gebruiker ophalen
PUT    /api/auth/user         - Profiel updaten
```

### Restaurant Endpoints
```
GET    /api/restaurants       - Alle restaurants (met filtering)
GET    /api/restaurants/{id}  - Specifiek restaurant
POST   /api/restaurants       - Nieuw restaurant (admin)
PUT    /api/restaurants/{id}  - Restaurant updaten (admin/owner)
DELETE /api/restaurants/{id}  - Restaurant verwijderen (admin)
```

### Table Endpoints
```
GET    /api/restaurants/{id}/tables     - Tafels van restaurant
GET    /api/tables/{id}                 - Specifieke tafel
POST   /api/restaurants/{id}/tables     - Nieuwe tafel (admin/owner)
PUT    /api/tables/{id}                 - Tafel updaten (admin/owner)
DELETE /api/tables/{id}                 - Tafel verwijderen (admin/owner)
```

### Reservation Endpoints
```
GET    /api/reservations                - Gebruiker's reserveringen
GET    /api/reservations/{id}           - Specifieke reservering
POST   /api/reservations                - Nieuwe reservering
PUT    /api/reservations/{id}           - Reservering wijzigen
DELETE /api/reservations/{id}           - Reservering annuleren
```

### Availability Endpoints
```
GET    /api/restaurants/{id}/availability/{date}  - Beschikbare tijden
POST   /api/availability/check                    - Check beschikbaarheid
```

## 3. DATABASE ONTWERP

### Users Table
- id, name, email, email_verified_at, password, phone, role (customer/admin/owner), created_at, updated_at

### Restaurants Table  
- id, name, description, address, city, postal_code, phone, email, opening_hours, image, user_id (owner), created_at, updated_at

### Tables Table
- id, restaurant_id, table_number, capacity, description, is_active, created_at, updated_at

### Reservations Table
- id, user_id, restaurant_id, table_id, date, time, party_size, status (pending/confirmed/cancelled/completed), special_requests, created_at, updated_at

### Time_Slots Table
- id, restaurant_id, day_of_week, start_time, end_time, slot_duration, is_active, created_at, updated_at

## 4. IMPLEMENTATIE STAPPEN

### Fase 1: Database & Models ✅ VOLTOOID
- [x] Basis migrations (users, cache, jobs)
- [x] Restaurant migrations en models
- [x] Table migrations en models  
- [x] Reservation migrations en models
- [x] Time_slots migrations en models
- [x] Model relationships
- [x] Seeders voor test data

### Fase 2: Authentication & Authorization ✅ VOLTOOID
- [x] JWT Authentication setup (Laravel Sanctum)
- [x] Auth controllers (register, login, logout)
- [x] Role-based middleware (customer, admin, owner)
- [x] User profile management

### Fase 3: Core API Controllers ✅ VOLTOOID
- [x] Restaurant Controller (CRUD + search)
- [x] Table Controller (restaurant tafels beheer)
- [x] Reservation Controller (reservering systeem)
- [x] Availability Controller (beschikbaarheid check)

### Fase 4: Validation & Business Logic 🚧 GROTENDEELS VOLTOOID
- [x] Form Request classes voor validatie
- [x] Reservation conflict detection
- [x] Capacity management logic
- [x] Time slot validation
- [ ] Email notifications (nice to have)

### Fase 5: Security & Performance 🚧 BASIS VOLTOOID
- [x] Rate limiting implementatie (Laravel standaard)
- [x] CORS setup voor frontend
- [x] Input sanitization (Laravel validatie)
- [ ] API response caching (performance optimalisatie)
- [x] Security headers (Laravel standaard)

### Fase 6: Testing & Logging 🚧 STRUCTUUR AANWEZIG
- [x] Feature tests voor alle endpoints (Laravel basis tests)
- [x] Unit tests voor business logic (Laravel basis tests)
- [x] Logging van reservering acties (Laravel logging)
- [x] Error handling en reporting (Laravel error handling)

### Fase 7: Frontend Applicatie ❌ NIET GEÏMPLEMENTEERD
- [ ] HTML/CSS/JavaScript frontend
- [ ] Restaurant overzicht pagina
- [ ] Reservering formulier
- [ ] User dashboard
- [ ] Admin panel

## 5. SECURITY REQUIREMENTS

- **Input validation** op alle endpoints
- **SQL injection** preventie (Eloquent ORM)
- **XSS protection** voor user inputs
- **CSRF protection** (API tokens)
- **Rate limiting** (60 requests per minute per user)
- **Role-based access control** (customer/admin/owner)
- **Email verification** voor nieuwe accounts  
- **Reservation ownership** validation
- **Time slot conflicts** prevention
- **HTTPS** in productie omgeving
- **Environment variables** voor gevoelige configuratie

## 6. BUSINESS RULES

- **Reservering tijden**: Minimaal 30 minuten, maximaal 3 uur
- **Advance booking**: Minimaal 1 uur van tevoren, maximaal 30 dagen
- **Cancellation policy**: Tot 2 uur voor reservering tijd
- **Table assignment**: Automatisch best passende tafel
- **Overbooking**: Niet toegestaan
- **Party size**: Maximaal 8 personen per reservering
- **Opening hours**: Per restaurant configureerbaar
- **Holiday closures**: Restaurant owner kan sluiting instellen