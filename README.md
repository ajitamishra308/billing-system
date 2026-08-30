# BillMate — Billing System

A full-stack billing system: **React (Vite)** frontend + **Node/Express + SQLite** backend.

Manage products, customers, generate bills/invoices, and view sales dashboards & reports.

---

## 📁 Project Structure

```
billing-system/
├── backend/          Express API + SQLite database
│   ├── db.js          Database schema + seed data
│   ├── server.js       Entry point
│   ├── middleware/     JWT auth middleware
│   └── routes/          auth, products, customers, billing, dashboard
└── frontend/         React app (Vite)
    └── src/
        ├── pages/       Login, Dashboard, Products, Customers, Billing, Invoice, Reports
        ├── components/  Sidebar, Topbar, Layout, Modal
        └── context/     Auth context
```

---

## 🚀 Setup & Run

### 1. Backend

```bash
cd backend
npm install
npm start
```

Backend runs at **http://localhost:5000**
A SQLite file `billing.sqlite` will be created automatically on first run, with:
- A default admin user: **username: `admin`**, **password: `admin123`**
- 5 sample products and 3 sample customers pre-seeded

> **Requires Node.js v22.5 or newer** (uses the built-in `node:sqlite` module — no native compilation, no Visual Studio / build tools needed). You'll see a one-line `ExperimentalWarning: SQLite is an experimental feature` in the console — that's expected and harmless.
>
> Optional: set `PORT` and `JWT_SECRET` environment variables to customize the port or JWT secret (e.g. `set JWT_SECRET=mysecret&& npm start` on Windows, or `JWT_SECRET=mysecret npm start` on Mac/Linux).

### 2. Frontend

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** and proxies `/api` calls to the backend automatically (see `vite.config.js`).

### 3. Login

Open http://localhost:5173 in your browser and log in with:
- Username: `admin`
- Password: `admin123`

---

## ✨ Features

- **Dashboard** — total sales, bills, products, customers, recent sales, 7-day sales chart, low-stock alerts
- **Products** — add/edit/delete, search, pagination, low-stock badges
- **Customers** — add/edit/delete, search, pagination, total-spent tracking
- **Billing** — pick a customer, search & add products to cart, adjust quantity, apply discount & tax %, choose payment mode, generate invoice
- **Invoice** — auto-numbered (`INV-YYYY-0001`), printable/downloadable (browser print-to-PDF), stock auto-deducted on generation
- **Reports** — sales by product (bar chart), payment status (donut chart), recent invoices list

---

## 🔧 Tech Stack

- **Frontend:** React 18, React Router, Recharts (charts), Axios, Vite
- **Backend:** Node.js (v22.5+), Express, built-in `node:sqlite`, JWT auth (jsonwebtoken), bcryptjs

---

## 📝 Notes for Production

- Change `JWT_SECRET` in a `.env` file before deploying.
- Add more users via the `users` table (passwords are hashed with bcrypt) — there's currently no signup UI, only the seeded `admin` account, by design (matches "Contact your administrator" flow from the original mockup).
- The SQLite DB file (`backend/billing.sqlite`) is your data — back it up regularly, or swap `db.js` for a hosted MySQL/Postgres client if you need multi-server deployment.
- To build the frontend for production: `cd frontend && npm run build` (outputs to `frontend/dist`, servable by any static host or by Express itself).
