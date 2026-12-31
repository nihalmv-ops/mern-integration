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
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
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

1. **Phase 1 – Project Setup and Modular Architecture** *(Current)*
   - Modular client and server folder structure
   - Express server setup with CORS, JSON parsing, centralized error handling, and `/api/health` endpoint
   - React + Vite + Tailwind CSS temporary landing page
   - Environment configuration templates and Git initialization
2. **Phase 2 – Database Connection & Authentication** *(Planned)*
   - MongoDB connection with Mongoose
   - User model, registration, login, password hashing, and JWT authentication
3. **Phase 3 – Customer & Lead Management (CRUD)** *(Planned)*
   - Customer schemas, REST APIs, and protected routes
4. **Phase 4 – CRM Dashboard & UI Integration** *(Planned)*
   - Login/Register pages, Dashboard layout, Axios API integration, and analytics
5. **Phase 5 – Testing, Polish & Final Documentation** *(Planned)*
   - End-to-end validation, screenshots, and assignment submission
