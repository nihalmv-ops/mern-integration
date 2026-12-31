# SmartCRM – Customer Relationship Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) Customer Relationship Management (CRM) web application developed as a college assignment using a modular, phase-by-phase architecture.

## Technology Stack

### Frontend
- React.js (Vite)
- JavaScript
- Tailwind CSS (`@tailwindcss/vite`)
- React Router DOM
- Axios

### Backend
- Node.js
- Express.js
- MongoDB & Mongoose
- bcryptjs
- jsonwebtoken
- dotenv
- cors

### Development Tools
- VS Code
- MongoDB Compass
- Postman
- Git & GitHub

## Folder Structure

```text
smart-crm/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Customer.js
│   │   └── User.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env.example
│   ├── app.js
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Installation Instructions

### 1. Backend Installation

```bash
cd server
npm install
```

Create a `.env` file in `server/` based on `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smartcrm_db
JWT_SECRET=replace_with_your_secret
CLIENT_URL=http://localhost:5173
```

### 2. Frontend Installation

```bash
cd client
npm install
```

Create a `.env` file in `client/` based on `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Local Development Commands

### Run Backend Server

```bash
cd server
npm run dev
```

Or production mode:

```bash
cd server
npm start
```

Health-check endpoint: `GET http://localhost:5000/api/health`

### Run Frontend Development Server

```bash
cd client
npm run dev
```

(`npm start` is also configured as an alias for `vite`.)

Build for production:

```bash
cd client
npm run build
```

## Project Development Phases

1. **Phase 1 – Project Setup and Modular Architecture** *(Completed)*
   - Modular client and server folder structure
   - Express server setup with CORS, JSON parsing, centralized error handling, and `/api/health` endpoint
   - React + Vite + Tailwind CSS temporary landing page
   - Environment configuration templates and Git initialization
2. **Phase 2 – MongoDB Connection & Mongoose Models** *(Completed)*
   - Local MongoDB connection (`smartcrm_db`) via Mongoose
   - `User` and `Customer` schemas with validation and indexes
3. **Phase 3 – User Registration, Login, Password Hashing & JWT Authentication** *(Current / Completed)*
   - User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`)
   - Password hashing with `bcryptjs` (10 salt rounds) and JWT signing (`jsonwebtoken`, 7-day expiry)
   - Reusable 404 and centralized error-handling middleware
4. **Phase 4 – Customer & Lead Management (CRUD) & Protected Routes** *(Planned)*
   - Auth middleware and customer REST endpoints
5. **Phase 5 – CRM Dashboard, Frontend Auth & Final Documentation** *(Planned)*
   - Login/Register pages, Dashboard layout, Axios API integration, and final submission

## Phase 3 – Authentication API Guide

### Overview
Phase 3 adds backend user registration and login using Express Router, Mongoose, `bcryptjs`, and JSON Web Tokens (`jsonwebtoken`).

### Required Environment Variables (`server/.env`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smartcrm_db
JWT_SECRET=replace_with_a_secure_random_secret
CLIENT_URL=http://localhost:5173
```

### Start & Test Backend
```bash
cd server
npm run dev
```

Send requests with `Content-Type: application/json` using Postman or `curl`:

#### 1. Register User — `POST /api/auth/register`
Sample request body:
```json
{
  "name": "Sample Student",
  "email": "student@example.com",
  "password": "SamplePassword123"
}
```
Expected HTTP status codes:
- `201 Created`: User created and JWT returned (without password).
- `400 Bad Request`: Missing fields, invalid email, invalid name length, or password < 8 chars / > 72 UTF-8 bytes.
- `409 Conflict`: Email is already registered.

#### 2. Login User — `POST /api/auth/login`
Sample request body:
```json
{
  "email": "student@example.com",
  "password": "SamplePassword123"
}
```
Expected HTTP status codes:
- `200 OK`: Login successful and JWT returned (without password).
- `400 Bad Request`: Missing email or password.
- `401 Unauthorized`: Invalid email or password.

### Security Notes
- **Password Hashing**: Passwords are never saved in plaintext. Before saving to MongoDB, `bcryptjs` generates a random 10-round salt and hashes the password (`bcrypt.hash()`). During login, `bcrypt.compare()` verifies the submitted password against the stored hash.
- **JWT Authentication**: `jwt.sign()` creates a signed token containing only the user's MongoDB `_id` with a `7d` expiration. JWTs are signed (not encrypted), so confidential data like passwords must never be placed in the payload. Later protected routes will verify tokens using `jwt.verify()`.
