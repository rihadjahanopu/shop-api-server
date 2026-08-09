# ⚙️ ShopAPI — Scalable REST API Backend & Public Mock Platform

![Node.js](https://img.shields.io/badge/Node.js-22-green?style=for-the-badge&logo=node.js)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6.3-2D3748?style=for-the-badge&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql)
![Vercel](https://img.shields.io/badge/Vercel_Ready-000000?style=for-the-badge&logo=vercel)

A production-ready, modular, and secure REST API server built with Node.js, Express, TypeScript, Prisma ORM, and PostgreSQL. Serves both as the backend for the E-Commerce platform and as a public JSONPlaceholder-style mock REST API platform.

---

## ⚡ Features & Architecture

- **🌐 Dual Public Mock & Real Auth Middleware**: Supports strict Bearer JWT & Cookie token verification for authenticated actions, with a seamless public demo user fallback when called without headers (perfect for JSONPlaceholder-style mock testing).
- **🛡️ Public Cross-Origin (CORS) & Security**: Configured with Helmet security headers and flexible CORS supporting wildcard (`*`) and dynamic multi-origin requests without browser blocking.
- **📄 OpenAPI 3.0 (Swagger) Export**: Exposes JSON specification endpoints (`/api/docs/openapi.json` & `/api/v1/openapi.json`) for instant 1-click import into Postman, Insomnia, or API gateways.
- **📦 Versioned Endpoints**: Features both `/api/v1/*` and `/api/*` route mappings.
- **🔒 Modular Architecture**: Layered architecture separating Routes, Controllers, Services, Middlewares, and Zod Validations.
- **☁️ Serverless Vercel Deployment**: Pre-configured with `vercel.json`, Prisma binary targets (`rhel-openssl-3.0.x`), and postinstall generation hooks.

---

## 🛠️ Tech Stack

- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **ORM**: [Prisma ORM](https://www.prisma.io/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (Supabase / Neon / Railway compatible)
- **Validation**: [Zod](https://zod.dev/)
- **Authentication**: JWT (`jsonwebtoken`) & `bcryptjs`

---

## 📂 Project Structure

```text
server/
├── prisma/
│   ├── schema.prisma          # PostgreSQL Database Schema & Enums
│   └── seed.ts                # Database Seeding Script (Admin, Products, Reviews)
├── src/
│   ├── config/
│   │   └── env.ts             # Environment Variable Loader & Types
│   ├── controllers/           # Express Request & Response Handlers
│   │   ├── auth.controller.ts
│   │   ├── category.controller.ts
│   │   ├── product.controller.ts
│   │   ├── review.controller.ts
│   │   └── user.controller.ts
│   ├── lib/
│   │   └── prisma.ts          # Centralized Prisma Client Singleton
│   ├── middlewares/           # Auth, Role, Error & Validation Middlewares
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── notFound.middleware.ts
│   │   └── validation.middleware.ts
│   ├── routes/                # Express Route Declarations
│   │   ├── auth.routes.ts
│   │   ├── category.routes.ts
│   │   ├── product.routes.ts
│   │   ├── review.routes.ts
│   │   └── user.routes.ts
│   ├── services/              # Database Business Logic Layer
│   │   ├── auth.service.ts
│   │   ├── category.service.ts
│   │   ├── product.service.ts
│   │   ├── review.service.ts
│   │   └── user.service.ts
│   ├── utils/                 # JWT, AppError & OpenAPI Spec Generators
│   │   ├── appError.ts
│   │   ├── jwt.ts
│   │   ├── openapiSpec.ts
│   │   └── response.ts
│   ├── validations/           # Zod Input Schemas
│   ├── app.ts                 # Express App Initialization & Middleware Setup
│   └── server.ts              # HTTP Server Entry Point
├── .env.example               # Environment Variables Template
├── package.json
├── tsconfig.json
└── vercel.json                # Vercel Serverless Function Config
```

---

## 📚 API Endpoints Summary

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Register new user | No |
| `POST` | `/api/v1/auth/login` | Authenticate & get JWT token | No |
| `GET` | `/api/v1/auth/me` | Get current profile | Yes (Bearer/Cookie) |

### Products (`/api/v1/products`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/products` | List products with pagination/filter | No |
| `GET` | `/api/v1/products/:id` | Get single product by ID | No |
| `POST` | `/api/v1/products` | Create product listing | Optional (Mock Fallback) |
| `PATCH` | `/api/v1/products/:id` | Update product (Owner/Admin) | Optional (Mock Fallback) |
| `DELETE` | `/api/v1/products/:id` | Soft delete product (Owner/Admin) | Optional (Mock Fallback) |

### Categories (`/api/v1/categories`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/categories` | List categories | No |
| `POST` | `/api/v1/categories` | Create category | Admin Only |
| `PATCH` | `/api/v1/categories/:id` | Update category | Admin Only |
| `DELETE` | `/api/v1/categories/:id` | Delete category | Admin Only |

### Reviews (`/api/v1/reviews`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/reviews` | List product reviews | No |
| `POST` | `/api/v1/reviews` | Create product review | Yes |

### OpenAPI Specification & Health
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Health Check Endpoint |
| `GET` | `/api/docs/openapi.json` | Downloadable OpenAPI 3.0 JSON Spec |

---

## 🚀 Getting Started

### 1. Installation

```bash
cd server
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Configure your PostgreSQL database connection string and secrets:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/shop_db?sslmode=require
JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=*
```

### 3. Database Migration & Seeding

```bash
# Push schema to database
npx prisma db push

# Generate Prisma Client
npm run prisma:generate

# Seed initial admin, products, and categories
npm run prisma:seed
```

### 4. Run Development Server

```bash
npm run dev
```

The server will start at [http://localhost:5000](http://localhost:5000).

---

## ☁️ Deployment (Vercel)

1. Push the repository to GitHub.
2. In Vercel, import the project and set the Root Directory to **`server`**.
3. Add Environment Variables in Vercel Dashboard:
   - `DATABASE_URL` (Connection string from Neon / Supabase)
   - `JWT_SECRET`
   - `CLIENT_URL` (`*` or your frontend domain)
4. Click **Deploy**. Vercel will build the serverless functions automatically using `vercel.json`.

---

## 📄 License

Distributed under the MIT License.
