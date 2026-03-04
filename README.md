# Grocery Commerce Platform (Spring Boot + React)

Production-grade grocery e-commerce application with a microservice-ready modular monolith backend and a modern React frontend.

## Tech Stack

- Backend: Java 21, Spring Boot 3, Spring Security, JWT, Spring Data JPA, Hibernate, PostgreSQL, Redis cache, Java Mail, Swagger/OpenAPI, Maven
- Frontend: React + Vite, Redux Toolkit, Axios, React Router, TailwindCSS, React Hook Form + Zod, Recharts
- Infra: Docker, Docker Compose

## Architecture

### Backend design

- Modular monolith with service boundaries:
  - `auth`
  - `user`
  - `category`
  - `product`
  - `cart`
  - `order`
  - `payment`
  - `review`
  - `wishlist`
  - `admin`
  - `notification`
  - `media`
- Layered architecture in each module:
  - Controller -> Service -> Repository -> Entity/DTO
- Cross-cutting modules:
  - Security (JWT + RBAC)
  - Global exception handling
  - Caching (Redis)
  - OpenAPI docs

### Frontend design

- Feature-first pages and reusable component architecture
- Global state managed by Redux Toolkit slices:
  - `authSlice`
  - `productSlice`
  - `cartSlice`
  - `orderSlice`
  - `userSlice`

## Project Structure

```text
.
├── backend
│   ├── src/main/java/com/grocery/app
│   │   ├── admin auth cart category common config media notification order payment product review security user wishlist
│   │   └── GroceryApplication.java
│   ├── src/main/resources
│   │   ├── application.yml
│   │   └── db/schema.sql
│   ├── Dockerfile
│   └── pom.xml
├── frontend
│   ├── src
│   │   ├── api
│   │   ├── components
│   │   ├── pages
│   │   ├── store/slices
│   │   ├── utils
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Backend API Coverage

### Authentication

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh-token`

### Users

- `GET /users/profile`
- `PUT /users/profile`
- `GET /users/orders`

### Categories

- `GET /categories`
- `POST /categories` (ADMIN)
- `PUT /categories/{id}` (ADMIN)
- `DELETE /categories/{id}` (ADMIN)

### Products

- `GET /products` (pagination/sorting/filter/search)
- `GET /products/{id}`
- `GET /products/category/{id}`
- `GET /products/search?q=`
- `GET /products/{id}/related`
- `GET /products/{id}/frequently-bought-together`
- `POST /products` (ADMIN)
- `PUT /products/{id}` (ADMIN)
- `DELETE /products/{id}` (ADMIN)

### Cart

- `GET /cart`
- `POST /cart/add`
- `PUT /cart/update`
- `DELETE /cart/remove/{id}`
- `DELETE /cart/clear`

### Orders

- `POST /orders/create`
- `GET /orders/user`
- `GET /orders/{id}`
- `PUT /orders/cancel/{id}`
- `PUT /orders/status/{id}/{status}` (ADMIN)

Order flow statuses:

- `PENDING`
- `CONFIRMED`
- `SHIPPED`
- `OUT_FOR_DELIVERY`
- `DELIVERED`
- `CANCELLED`

### Payments

- `POST /payment/create`
- `POST /payment/webhook` (ADMIN simulation)
- `GET /payment/status/{id}`

### Reviews

- `POST /reviews`
- `GET /reviews/product/{id}`
- `DELETE /reviews/{id}`

### Wishlist

- `GET /wishlist`
- `POST /wishlist?productId=`
- `DELETE /wishlist/{id}`

### Admin

- `GET /admin/analytics`
- `GET /admin/orders`
- `PUT /admin/orders/{id}/status?status=`

### Media

- `POST /media/upload` (ADMIN)
- `GET /uploads/{fileName}`

## Sample API Responses

### Login (`POST /auth/login`)

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<refresh-token>",
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

### Products (`GET /products?page=0&size=2`)

```json
{
  "success": true,
  "message": "Success",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "Organic Banana",
        "price": 2.99,
        "discountPrice": 2.49,
        "stock": 250,
        "categoryId": 1,
        "categoryName": "Fruits"
      }
    ],
    "page": 0,
    "size": 2,
    "totalElements": 120,
    "totalPages": 60,
    "last": false
  }
}
```

### Create Order (`POST /orders/create`)

```json
{
  "success": true,
  "message": "Order created",
  "data": {
    "id": 101,
    "totalPrice": 34.75,
    "status": "PENDING",
    "paymentStatus": "PENDING",
    "createdAt": "2026-03-04T05:00:00Z",
    "addressId": 10,
    "items": [
      {
        "productId": 1,
        "quantity": 2,
        "price": 4.5,
        "subTotal": 9.0
      }
    ]
  }
}
```

## Database Schema

- SQL file: `backend/src/main/resources/db/schema.sql`
- Covers all required entities and relationships:
  - Users, Addresses, Categories, Products, Carts, CartItems, Orders, OrderItems, Payments, Reviews, Wishlist, RefreshTokens

## Local Setup

### Prerequisites

- Java 21
- Maven 3.9+
- Node.js 20+
- npm 10+
- PostgreSQL 15+
- Redis 7+

### 1) Backend

```bash
cd backend
mvn spring-boot:run
```

Swagger UI:

- `http://localhost:8080/swagger-ui.html`

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend:

- `http://localhost:5173`

## Docker Setup

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`
- Swagger: `http://localhost:8080/swagger-ui.html`
- MailHog UI: `http://localhost:8025`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## Security

- JWT-based stateless authentication
- Role-based access control (`ADMIN`, `USER`)
- Protected admin endpoints with method-level guards
- Password hashing via BCrypt

## Performance Features

- Redis caching for product listing endpoints
- Pagination/sorting/filtering on catalog APIs
- Lazy-loaded frontend route chunks
- Optimized product filtering with JPA Specifications

## Notes

- Payment integration is simulation-ready (`/payment/create` + `/payment/webhook`) and can be swapped for Stripe/Razorpay SDK integration.
- Local image storage is implemented via `/media/upload`; can be replaced with Cloudinary in the same service boundary.
- Default seeded admin (configurable):
  - Email: `admin@grocery.local`
  - Password: `Admin@123`
