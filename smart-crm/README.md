# SmartCRM – Customer Relationship Management System

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** Customer Relationship Management (CRM) web application built as a college assignment. SmartCRM allows users to securely register, sign in with JWT authentication, visualize live customer analytics on a responsive dashboard, and manage their own customer and lead records with full CRUD, search, filtering, sorting, and pagination.

## GitHub Repository & Live Deployment

- **Repository URL**: `https://github.com/nihalmv-ops/mern-integration.git`
- **Main Branch**: `master`
- **Live Frontend (Vercel)**: `https://mern-integration-black.vercel.app`
- **Live Backend (Render)**: `https://mern-integration-cn6a.onrender.com`
- **Health Endpoint**: `https://mern-integration-cn6a.onrender.com/api/health`

## Key Features

- **JWT Authentication & Security**: Registration, login, `bcryptjs` password hashing (`10` salt rounds), signed JWT tokens (`7d` expiration), protected routes (`protect` middleware), and `/api/auth/me` session verification.
- **Dashboard & Live Analytics**: Summary stat cards (`Total`, `Active`, `Leads`, `Inactive`), **Customer Status Distribution** chart, **New Customers & Growth Overview** (6-month bar + cumulative trend chart), and the latest 5 customer records fetched from MongoDB via `GET /api/customers/stats`.
- **Customer Management (CRUD)**: Create, view details modal, edit, and delete (with confirmation modal) customer records strictly isolated per authenticated user (`createdBy: req.user._id`).
- **Search, Filter, Sort & Pagination**: Safe regex-escaped search (`name`, `email`, `company`, `phone`), status filter (`Lead`, `Active`, `Inactive`), sorting (`createdAt`, `name`, `status`), and pagination.
- **Responsive SaaS UI & Notifications**: Desktop sidebar + mobile drawer, responsive tables/cards, accessible native `<dialog>` modals, and toast notifications for success and error feedback.

## Technology Stack

### Frontend
- React.js (`^19.3.1`) & Vite (`^8.4.6`)
- JavaScript (ES Modules)
- Tailwind CSS (`@tailwindcss/vite`)
- React Router DOM (`^7.18.8`)
- Axios (`^1.23.0`)
- Lucide React (`^1.98.0`)

### Backend
- Node.js & Express.js (`^5.3.0`)
- MongoDB & Mongoose (`^9.14.2`)
- `bcryptjs` (`^3.0.3`)
- `jsonwebtoken` (`^9.0.3`)
- `dotenv` & `cors`

### Development Tools
- VS Code, MongoDB Compass, Postman, Git & GitHub

## Project Folder Structure

```text
smart-crm/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/          # Button, Card, ConfirmModal, EmptyState, ErrorMessage, Input, LoadingSpinner, Select, ToastContainer
│   │   │   ├── customers/       # CustomerForm, CustomerTable, CustomerViewModal, StatusBadge
│   │   │   ├── dashboard/       # StatCard, StatusDistributionChart, CustomerGrowthChart
│   │   │   └── layout/          # DashboardLayout, Header, Sidebar
│   │   ├── context/             # AuthContext, NotificationContext
│   │   ├── pages/               # Login, Register, Dashboard, Customers, AddCustomer, EditCustomer, Profile, NotFound
│   │   ├── routes/              # AppRoutes, ProtectedRoute
│   │   ├── services/            # api.js, authService.js, customerService.js
│   │   ├── styles/              # index.css (Tailwind CSS v4 + dialog rules)
│   │   ├── utils/               # formatDate.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── customerController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Customer.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── customerRoutes.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env.example
│   ├── app.js
│   └── package.json
├── screenshots/
├── .gitignore
├── README.md
└── render.yaml
```

## Installation & Setup Instructions

### 1. MongoDB Setup
Ensure MongoDB Community Server is running locally on port `27017`:
- Connection URI: `mongodb://127.0.0.1:27017/smartcrm_db`
- You can inspect collections (`users`, `customers`) in **MongoDB Compass** using `mongodb://127.0.0.1:27017`.

### 2. Backend Setup (`server/`)
```bash
cd smart-crm/server
npm install
```
Create `smart-crm/server/.env` based on `server/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smartcrm_db
JWT_SECRET=replace_with_a_secure_random_secret
CLIENT_URL=http://localhost:5173
```
Generate a secure local secret with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup (`client/`)
```bash
cd smart-crm/client
npm install
```
Create `smart-crm/client/.env` based on `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend development server:
```bash
npm run dev
```
Build for production:
```bash
npm run build
```

## API Endpoint Documentation

### Health & Authentication (`/api`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Verify Express API availability (`200`) |
| `POST` | `/api/auth/register` | Public | Register user, hash password, return user & JWT (`201`) |
| `POST` | `/api/auth/login` | Public | Verify password & return user & JWT (`200`) |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user profile (`200`) |

### Customer Management & Analytics (`/api/customers`)
All customer endpoints require `Authorization: Bearer <token>`. Records are scoped strictly to `req.user._id`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/customers/stats` | Summary counts, status distribution, 6-month growth, and latest 5 customers (`200`) |
| `POST` | `/api/customers` | Create a new customer (`201` / `400` / `409`) |
| `GET` | `/api/customers` | List customers with `search`, `status`, `sortBy`, `order`, `page`, `limit` (`200`) |
| `GET` | `/api/customers/:id` | Get a single customer belonging to the current user (`200` / `400` / `404`) |
| `PUT` | `/api/customers/:id` | Update allowed customer fields (`200` / `400` / `404` / `409`) |
| `DELETE` | `/api/customers/:id` | Delete a customer belonging to the current user (`200` / `400` / `404`) |

## Testing Instructions

1. Start MongoDB locally on `127.0.0.1:27017`.
2. Start backend (`cd smart-crm/server && npm run dev`) and verify `GET http://localhost:5000/api/health`.
3. Start frontend (`cd smart-crm/client && npm run dev`) and open `http://localhost:5173`.
4. Walk through the end-to-end flow:
   - Register a new user at `/register` → redirects to `/dashboard`.
   - Add customers at `/customers/add` (`Lead`, `Active`, `Inactive`) and confirm Dashboard cards, charts, and recent 5 list update.
   - Test search, status filter, sorting, pagination, view modal, edit, and delete confirmation on `/customers`.
   - Verify `/profile`, page refresh persistence, logout, and redirect back to `/login`.
   - Register a second user to verify per-user data isolation on both `/customers` and `/dashboard`.

## Screenshots

Store assignment evidence screenshots in `smart-crm/screenshots/`:
- Login & Registration pages
- Dashboard with live summary cards, charts, and recent customers
- Customer Management table (desktop & mobile drawer views)
- Add/Edit Customer form & Delete confirmation modal
- Profile page, Postman API responses, and MongoDB Compass (`users` and `customers` collections)

## Production Deployment (MongoDB Atlas + Render + Vercel)

### 1. MongoDB Atlas Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user (`Database Access`) with read/write permissions on `smartcrm_db`.
3. Configure `Network Access` to allow Render's outbound IPs (or restrict to Render static IPs if on a paid tier; avoid unrestricted `0.0.0.0/0` where possible).
4. Copy the Atlas connection string with database name `smartcrm_db`:
   ```text
   mongodb+srv://<db_username>:<db_password>@<cluster_url>/smartcrm_db?retryWrites=true&w=majority
   ```

### 2. Backend Deployment on Render
1. Create a **New Web Service** on [Render](https://render.com) connected to `https://github.com/nihalmv-ops/mern-integration.git` (or use `smart-crm/render.yaml`).
2. Configure build and start settings:
   - **Root Directory**: `smart-crm/server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add Environment Variables in Render:
   - `NODE_ENV` = `production`
   - `MONGO_URI` = *(your MongoDB Atlas URI)*
   - `JWT_SECRET` = *(a strong 64-char random hex secret)*
   - `CLIENT_URL` = *(your deployed Vercel URL, e.g. `https://mern-integration-black.vercel.app`)*
4. Verify `GET https://<your-render-url>/api/health` returns `{"success":true,"message":"SmartCRM API is running","database":"connected"}`.

### 3. Frontend Deployment on Vercel
1. Import `https://github.com/nihalmv-ops/mern-integration.git` into [Vercel](https://vercel.com).
2. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `smart-crm/client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable in Vercel:
   - `VITE_API_URL` = `https://<your-render-url>/api`
4. Deploy and copy your live Vercel URL back into Render's `CLIENT_URL` variable so CORS allows production requests. (`smart-crm/client/vercel.json` handles SPA route rewrites so refreshing `/dashboard` or `/customers` never returns 404.)

## Development Phases Summary

1. **Phase 1**: Project Setup and Modular MERN Architecture
2. **Phase 2**: MongoDB Connection & Mongoose Schemas (`User`, `Customer`)
3. **Phase 3**: User Registration, Login, `bcryptjs` Hashing & JWT Generation
4. **Phase 4**: JWT Authentication Middleware (`protect`) & `GET /api/auth/me`
5. **Phase 5**: Customer CRUD Backend APIs & User Data Isolation
6. **Phase 7**: React + Tailwind CSS Frontend UI & Routing
7. **Phase 8**: Frontend JWT Auth Integration (`AuthContext`, `ProtectedRoute`, Axios Interceptors)
8. **Phase 10**: Live Dashboard Analytics, Full Customer CRUD Integration, Notifications & Final Polish
9. **Phase 11**: Production Deployment Configuration (MongoDB Atlas, Render, Vercel)
