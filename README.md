# Back-end Assignment-4

**student:** Bek Madias
**group:** SE-2430

# Product Reviews & Orders API

A professional RESTful API built with Node.js, Express, and MongoDB featuring **MVC architecture**, **JWT authentication**, and **Role-Based Access Control (RBAC)**.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Project Architecture](#project-architecture)
- [Two Objects Relationship](#two-objects-relationship)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Role-Based Access Control](#role-based-access-control)
- [Security Features](#security-features)
- [Testing with Postman](#testing-with-postman)
- [Sample Test Accounts](#sample-test-accounts)

---

## Overview

This API provides a complete backend solution for managing products and their reviews. It implements industry-standard security practices including password hashing with bcrypt and JWT-based authentication with role-based access control.

### Key Technologies

| Technology     | Purpose                    |
| -------------- | -------------------------- |
| **Node.js**    | Runtime environment        |
| **Express.js** | Web framework              |
| **MongoDB**    | Database                   |
| **Mongoose**   | ODM for MongoDB            |
| **JWT**        | Token-based authentication |
| **bcryptjs**   | Password hashing           |

---

## Features

- Complete CRUD operations for Products and Reviews
- User authentication (Register/Login)
- Password hashing with bcrypt (12 salt rounds)
- JWT-based authorization
- Role-Based Access Control (Admin/User)
- Input validation
- Error handling middleware
- Request logging
- Rate limiting
- Pagination & filtering
- Search functionality

---

## Project Architecture (MVC Pattern)

```
assignment-4/
├── config/
│   ├── index.js              # Config exports
│   └── database.js           # MongoDB connection
├── controllers/
│   ├── index.js              # Controller exports
│   ├── authController.js     # Authentication logic
│   ├── productController.js  # Product CRUD logic
│   └── reviewController.js   # Review CRUD logic
├── middleware/
│   ├── index.js              # Middleware exports
│   ├── auth.js               # JWT authentication & RBAC
│   ├── errorHandler.js       # Global error handling
│   └── logger.js             # Request logging & rate limiting
├── models/
│   ├── index.js              # Model exports
│   ├── User.js               # User schema with password hashing
│   ├── Product.js            # Product schema (Primary Object)
│   └── Review.js             # Review schema (Secondary Object)
├── routes/
│   ├── index.js              # Route exports
│   ├── authRoutes.js         # Authentication routes
│   ├── productRoutes.js      # Product routes
│   └── reviewRoutes.js       # Review routes
├── utils/
│   └── seeder.js             # Database seeding script
├── .env                      # Environment variables
├── .gitignore                # Git ignore file
├── package.json              # Project dependencies
├── server.js                 # Application entry point
└── README.md                 # Documentation
```

---

## Two Objects Relationship

### Primary Object: **Product**

The core entity representing items in the store.

| Field           | Type     | Description                    |
| --------------- | -------- | ------------------------------ |
| name            | String   | Product name (required)        |
| description     | String   | Product description (required) |
| price           | Number   | Product price (required)       |
| category        | String   | Product category (enum)        |
| brand           | String   | Brand name                     |
| stock           | Number   | Available quantity             |
| images          | Array    | Product images                 |
| averageRating   | Number   | Calculated from reviews        |
| numberOfReviews | Number   | Total review count             |
| createdBy       | ObjectId | Reference to User              |

### Secondary Object: **Review**

Related entity - One Product has Many Reviews.

| Field              | Type     | Description                     |
| ------------------ | -------- | ------------------------------- |
| title              | String   | Review title (required)         |
| comment            | String   | Review content (required)       |
| rating             | Number   | 1-5 rating (required)           |
| product            | ObjectId | Reference to Product (required) |
| user               | ObjectId | Reference to User (required)    |
| isVerifiedPurchase | Boolean  | Purchase verification           |
| helpfulVotes       | Number   | Helpful vote count              |

### Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User     │       │   Product   │       │   Review    │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ _id         │◄──────│ createdBy   │       │ product ────┼──► Product
│ name        │       │ name        │◄──────│ user ───────┼──► User
│ email       │       │ description │       │ title       │
│ password    │       │ price       │       │ comment     │
│ role        │       │ category    │       │ rating      │
└─────────────┘       └─────────────┘       └─────────────┘
       │                                           ▲
       └───────────────────────────────────────────┘
                    (One User can have Many Reviews)
```

---

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/Rtyrrx/Back-end-assignment-4.gits
   cd assignment-4
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file:

   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/product_reviews_db
   JWT_SECRET=your_super_secret_jwt_key_change_in_production_123!@#
   JWT_EXPIRE=7d
   BCRYPT_SALT_ROUNDS=12
   ```

4. **Start MongoDB**

   ```bash
   mongod
   ```

5. **Seed the database**

   ```bash
   npm run seed
   ```

6. **Start the server**

   ```bash
   # Development mode auto-restart
   npm run dev

   # Production mode
   npm start
   ```

7. **Verify installation**

   Visit: `http://localhost:5000/health`

---

## Environment Variables

| Variable             | Description                | Default     |
| -------------------- | -------------------------- | ----------- |
| `PORT`               | Server port                | 5000        |
| `NODE_ENV`           | Environment mode           | development |
| `MONGODB_URI`        | MongoDB connection string  | -           |
| `JWT_SECRET`         | Secret key for JWT signing | -           |
| `JWT_EXPIRE`         | Token expiration time      | 7d          |
| `BCRYPT_SALT_ROUNDS` | Password hashing rounds    | 12          |

---

## API Documentation

### Base URL

```
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint                | Description       | Access  |
| ------ | ----------------------- | ----------------- | ------- |
| POST   | `/auth/register`        | Register new user | Public  |
| POST   | `/auth/login`           | Login user        | Public  |
| GET    | `/auth/me`              | Get current user  | Private |
| PUT    | `/auth/me`              | Update profile    | Private |
| PUT    | `/auth/change-password` | Change password   | Private |
| GET    | `/auth/users`           | Get all users     | Admin   |
| DELETE | `/auth/users/:id`       | Delete user       | Admin   |

### Product Endpoints

| Method | Endpoint                  | Description            | Access |
| ------ | ------------------------- | ---------------------- | ------ |
| GET    | `/products`               | Get all products       | Public |
| GET    | `/products/:id`           | Get single product     | Public |
| GET    | `/products/top-rated`     | Get top rated products | Public |
| GET    | `/products/category/:cat` | Get by category        | Public |
| GET    | `/products/stats`         | Get product statistics | Admin  |
| POST   | `/products`               | Create product         | Admin  |
| PUT    | `/products/:id`           | Update product         | Admin  |
| DELETE | `/products/:id`           | Delete product         | Admin  |

### Review Endpoints

| Method | Endpoint                | Description         | Access      |
| ------ | ----------------------- | ------------------- | ----------- |
| GET    | `/reviews`              | Get all reviews     | Public      |
| GET    | `/reviews/:id`          | Get single review   | Public      |
| GET    | `/reviews/my-reviews`   | Get user's reviews  | Private     |
| GET    | `/products/:id/reviews` | Get product reviews | Public      |
| POST   | `/products/:id/reviews` | Create review       | Private     |
| PUT    | `/reviews/:id`          | Update review       | Owner/Admin |
| DELETE | `/reviews/:id`          | Delete review       | Owner/Admin |
| PUT    | `/reviews/:id/helpful`  | Vote helpful        | Private     |

---

## Role-Based Access Control

### User Roles

| Role      | Permissions                                                 |
| --------- | ----------------------------------------------------------- |
| **user**  | Read all resources, Create/Edit/Delete own reviews          |
| **admin** | Full access to all resources, Manage products, Manage users |

### Access Control Matrix

| Resource     | GET    | POST              | PUT         | DELETE      |
| ------------ | ------ | ----------------- | ----------- | ----------- |
| **Products** | Public | Admin             | Admin       | Admin       |
| **Reviews**  | Public | Auth User         | Owner/Admin | Owner/Admin |
| **Users**    | Admin  | Public (register) | Owner       | Admin       |

### How RBAC Works

1. **Public Routes** - No authentication required
   - GET all products, GET single product
   - GET all reviews, GET single review

2. **Protected Routes** - Login required (any role)
   - POST review (create)
   - PUT/DELETE own review
   - GET own profile

3. **Admin Routes** - Admin role required
   - POST/PUT/DELETE products
   - GET all users
   - DELETE any user

### Implementation

```javascript
router.post("/products", authenticate, authorize("admin"), createProduct);

if (review.user !== req.user.id && req.user.role !== "admin") {
  return res.status(403).json({ message: "Not authorized" });
}
```

---

## Security Features

### 1. Password Hashing (bcrypt)

```javascript
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});
```

### 2. JWT Authentication

```javascript
const token = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "7d" },
);

const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

### 3. Security Headers

- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block

### 4. Rate Limiting

- 100 requests per 15 minutes per IP

---

## Testing with Postman

### Import Collection

1. Import the `postman_collection.json` file into Postman
2. Set the `baseUrl` variable to `http://localhost:5000/api`

### Test Scenarios

#### Scenario 1: User vs Admin Access

**User trying to create a product (should fail):**

```
POST /api/products
Authorization: Bearer <user_token>
Response: 403 Forbidden - "Role 'user' is not authorized"
```

**Admin creating a product (should succeed):**

```
POST /api/products
Authorization: Bearer <admin_token>
Response: 201 Created
```

#### Scenario 2: Authentication Flow

```
1. POST /api/auth/register → Creates new user
2. POST /api/auth/login → Returns JWT token
3. GET /api/auth/me (with token) → Returns user profile
```

---

## Sample Test Accounts

After running `npm run seed`:

| Role  | Email             | Password |
| ----- | ----------------- | -------- |
| Admin | admin@example.com | admin123 |
| User  | john@example.com  | user123  |
| User  | jane@example.com  | user123  |

---

## NPM Scripts

| Command              | Description                           |
| -------------------- | ------------------------------------- |
| `npm start`          | Start production server               |
| `npm run dev`        | Start development server with nodemon |
| `npm run seed`       | Seed database with sample data        |
| `npm run seed -- -d` | Clear all data from database          |

---

## Assignment Requirements Checklist

- [x] **MVC Architecture** - Code organized into Models, Routes, Controllers, Middleware
- [x] **Two Related Objects** - Products (Primary) and Reviews (Secondary)
- [x] **Full CRUD for Both Objects** - Create, Read, Update, Delete implemented
- [x] **User Model** - Email, password (hashed), role fields
- [x] **Password Hashing** - bcrypt with 12 salt rounds
- [x] **JWT Authorization** - Token-based authentication
- [x] **Public GET Routes** - Anyone can read products/reviews
- [x] **Protected Routes** - Login required for certain actions
- [x] **Admin RBAC** - Only admins can POST/PUT/DELETE products

---

## License

ISC

---
