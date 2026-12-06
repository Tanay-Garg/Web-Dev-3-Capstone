# OneStop Mart

OneStop Mart is a full-stack e-commerce and order management application built for the Web Development capstone. It is designed around a simple idea: customers should be able to sign up, discover useful products across everyday departments, save favourites, place an order and follow it without navigating a complicated site.

The visual experience uses a green, white and black storefront with product-led imagery, animated interactions, responsive sections and a separate shop administration desk.

## Project layout

```text
Web-Dev-Capstone/
├── frontend/                  React + Vite storefront
│   ├── src/components/        Reusable cards, icons and drawers
│   ├── src/pages/             Authentication, storefront and admin screens
│   ├── src/lib/               Firebase client and API client
│   └── .env.example           Firebase Web SDK settings
├── backend/                   Node.js + Express API
│   ├── src/config/            MongoDB and Firebase Admin configuration
│   ├── src/controllers/       Request handlers
│   ├── src/middlewares/       Authentication and error handling
│   ├── src/models/            Mongoose schemas
│   ├── src/routes/            REST endpoints
│   ├── src/services/          Email and Socket.IO helpers
│   └── scripts/               Sample catalogue seeder
└── package.json               Commands for both apps
```

## Main features

- Firebase email/password sign-up and login. The first screen is sign-up; successful sign-up returns the shopper to login using the same credentials.
- Separate Firebase-backed administrator login at `/admin/login`.
- Seven product departments: Electronics, Beauty & Cosmetics, Toys & Games, Everyday Essentials, Home Decor, Kitchen & Dining, and Fashion & Accessories.
- Sample product catalogue with realistic product photographs.
- Search, department filters, sorting, wishlist, cart, order checkout and order history.
- Admin dashboard for product listing, product create/edit/delete, category management, stock, order status management and summary figures.
- MongoDB persistence, Firebase ID-token authorization, role-protected REST API routes, Socket.IO notifications and optional order email support.

## Setup

### 1. Install dependencies

From the project root:

```bash
npm install
npm run install:apps
```

### 2. Create environment files

Copy each example file before adding values:

```bash
Copy-Item frontend/.env.example frontend/.env
Copy-Item backend/.env.example backend/.env
```

`frontend/.env` needs the Firebase Web App values from Firebase Console → Project settings → Your apps.

`backend/.env` needs a MongoDB URI and Firebase Admin service-account values from Firebase Console → Project settings → Service accounts. Set `CLIENT_URL=http://localhost:5173` for local development.

Enable **Email/Password** under Firebase Console → Authentication → Sign-in method.

### 3. Create the admin account

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` in `backend/.env`. When the backend starts with valid Firebase Admin credentials, it creates or updates that Firebase user and adds the Firebase `admin` custom claim. Sign in at `/admin/login` with that separate email and password.

Do not put the admin password in `frontend/.env` or commit either `.env` file.

### 4. Seed the catalogue

Make sure MongoDB is running, then execute:

```bash
npm run seed
```

This creates seven categories and twenty-one sample products. Rerunning the seed script replaces the sample products and categories.

### 5. Start the app

```bash
npm run dev
```

The frontend opens at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Authentication flow

```mermaid
sequenceDiagram
  participant Shopper
  participant Frontend as React frontend
  participant Firebase as Firebase Auth
  participant API as Express API
  participant DB as MongoDB
  Shopper->>Frontend: Open website
  Frontend->>Shopper: Show Sign-up page
  Shopper->>Firebase: Create account
  Firebase-->>Frontend: Account created
  Frontend->>Firebase: Sign out and show Login page
  Shopper->>Firebase: Log in with same credentials
  Firebase-->>Frontend: Firebase ID token
  Frontend->>API: Bearer ID token + profile sync
  API->>Firebase: Verify ID token
  API->>DB: Create or update customer profile
  API-->>Frontend: Role and profile
  Frontend->>Shopper: Open OneStop Mart
```

## API areas

| Area | Examples | Access |
| --- | --- | --- |
| Authentication | `POST /api/auth/sync`, `GET /api/auth/me` | Firebase user |
| Catalogue | `GET /api/categories`, `GET /api/products` | Public |
| Wishlist | `GET /api/wishlist`, `POST /api/wishlist/:productId` | Firebase user |
| Orders | `GET /api/orders`, `POST /api/orders` | Firebase user |
| Product management | `POST/PATCH/DELETE /api/products` | Admin |
| Category management | `POST/PATCH/DELETE /api/categories` | Admin |
| Admin overview | `GET /api/admin/dashboard` | Admin |

## Deployment notes

Deploy `frontend` as a Vite static site and `backend` as a Node.js service. Use MongoDB Atlas in production. Set the deployed frontend URL in `CLIENT_URL`, set `VITE_API_URL=https://your-api-domain/api`, and configure Firebase Authorized Domains to include the deployed frontend host. Add the production domain to your CORS and Firebase settings before testing authentication.

## Product photography

The seeded sample catalogue uses remote photo URLs from Unsplash as realistic placeholders. Replace them with your own licensed images before a commercial launch. The image URLs are kept in `backend/scripts/seedCatalog.js` and `frontend/src/data/catalog.js`.
