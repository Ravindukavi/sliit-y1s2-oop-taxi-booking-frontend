# Dash Drive — Frontend Web Client

React and Vite web client for **Dash Drive**, a full-stack Taxi and Cab Service Booking Platform built with React 19, React Router 7, Tailwind CSS v4, and Axios. Developed for the **SE1020 — Object-Oriented Programming** module (Year 1, Semester 2) at SLIIT Matara Center (**Group 23**, Batch `MTR-Y1S2-WD023`).

- **Frontend Repository:** [sliit-y1s2-oop-taxi-booking-frontend](https://github.com/Ravindukavi/sliit-y1s2-oop-taxi-booking-frontend)
- **Backend Repository:** [sliit-y1s2-oop-taxi-booking-backend](https://github.com/Ravindukavi/sliit-y1s2-oop-taxi-booking-backend)

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Portals & Route Reference](#portals--route-reference)
- [Sidebar Navigation](#sidebar-navigation)
- [Core Modules & Frontend Features](#core-modules--frontend-features)
- [Backend API Integration](#backend-api-integration)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)
- [Known Gaps & Production Hardening Notes](#known-gaps--production-hardening-notes)
- [Team & Academic Context](#team--academic-context)

## Overview

Dash Drive provides dedicated web portals for **Passengers (`CUSTOMER`)**, **Drivers (`DRIVER`)**, and **Super Administrators (`SUPER_ADMIN`)**. The frontend handles account registration and sign-in, role-gated client-side routing via `localStorage` session persistence (`dashdrive_user`), ride booking and fleet workflows, dynamic fare estimation, payment checkout and ledger views, and passenger review and safety report management against the Spring Boot REST API.

## Architecture

The application uses React Router v7 nested route layouts to separate public authentication screens from role-protected dashboard portals wrapped in `MainLayout`.

~~~text
+--------------------------------------------+
|         Browser (http://localhost:5173)    |
+---------------------+----------------------+
                      |
                      v
+--------------------------------------------+
|        AppRouter (react-router-dom)        |
|  PublicRoute  |  RoleRoute (CUSTOMER,      |
|               |  DRIVER, SUPER_ADMIN)      |
+---------------------+----------------------+
                      |
          +-----------+-----------+
          v                       v
+-------------------+   +--------------------+
|   Public Pages    |   |     MainLayout     |
| Login / Register  |   | Role Sidebar Nav & |
+-------------------+   |   Portal Pages     |
                        +---------+----------+
                                  |
                                  v
                        +--------------------+
                        |  Axios HTTP Client |
                        +---------+----------+
                                  |
                                  v
                        +--------------------+
                        |  Spring Boot API   |
                        | localhost:8080/api |
                        +--------------------+
~~~

## Tech Stack

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| UI Library | React & React DOM | `^19.2.0` |
| Build Tool & Dev Server | Vite | `^7.3.1` (`@vitejs/plugin-react` `^5.1.1`) |
| Routing | React Router DOM | `^7.13.1` |
| Styling | Tailwind CSS | `^4.2.1` (`@tailwindcss/vite` `^4.2.1`, PostCSS `^8.5.8`, Autoprefixer `^10.4.27`) |
| HTTP Client | Axios | `^1.13.6` |
| Icons | React Icons | `^5.5.0` |
| Runtime Prop Validation | PropTypes | `^15.8.1` |
| Linting | ESLint | `^9.39.1` (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) |
| Version Control | Git & GitHub | Fork & Pull Request workflow |

## Portals & Route Reference

All application routes are declared in `src/Routes/AppRouter.jsx` (19 page routes plus root and wildcard fallbacks). Session checks read the JSON user object stored under `localStorage["dashdrive_user"]`.

### Public Routes (`PublicRoute`)

| Path | Component | Access Behavior |
| :--- | :--- | :--- |
| `/login` | `Login` | Renders sign-in form; redirects authenticated users away from auth pages |
| `/register` | `Register` | Renders account creation form with Passenger / Driver role toggle |

### Customer Portal (`RoleRoute` — `CUSTOMER`, wrapped in `MainLayout`)

| Path | Component | Purpose |
| :--- | :--- | :--- |
| `/customer/dashboard` | `CustomerDashboard` | Passenger home portal |
| `/bookings` | `BookingHistory` | View passenger ride history |
| `/bookings/request` | `RequestRide` | Submit a new ride request |
| `/pricing` | `FareEstimator` | Estimate trip fares |
| `/reviews` | `MyReviews` | View, edit, and delete submitted trip reviews and safety reports |
| `/reviews/submit` | `SubmitReview` | Submit a new standard rating or safety report |
| `/payments/checkout` | `PaymentCheckout` | Complete ride payment checkout |
| `/payments/history` | `PaymentHistory` | View passenger billing and ledger history |

### Driver Portal (`RoleRoute` — `DRIVER`, wrapped in `MainLayout`)

| Path | Component | Purpose |
| :--- | :--- | :--- |
| `/driver/dashboard` | `DriverDashboard` | Driver home portal |
| `/driver/jobs` | `DriverJobs` | View and handle active ride jobs |
| `/driver/reviews` | `DriverReviews` | View approved passenger ratings |
| `/vehicles` | `VehicleList` | Manage registered fleet vehicles |
| `/vehicles/add` | `AddVehicleForm` | Register a new vehicle |

### Super Admin Portal (`RoleRoute` — `SUPER_ADMIN`, wrapped in `MainLayout`)

| Path | Component | Purpose |
| :--- | :--- | :--- |
| `/admin/dashboard` | `SuperAdminDashboard` | Admin overview and driver verification |
| `/admin/pricing` | `AdminPricing` | Manage base and per-km fare configurations |
| `/admin/reviews` | `AdminReviews` | Moderate pending reviews/safety reports and trigger OOP rule check |
| `/admin/payments` | `AdminPayments` | View and manage platform revenue ledgers |

### Fallback Routes

| Path | Behavior |
| :--- | :--- |
| `/` | Redirects to `/login` |
| `*` | Renders `NotFound` |

## Sidebar Navigation

Menu definitions are centralized in `src/config/navigation.js`:

- **`customerNavItems`:** Dashboard, My Rides (Request a Ride, Ride History), Fare Estimates, Billing History, My Reviews, and My Profile.
- **`driverNavItems`:** Dashboard, My Fleet (Manage Vehicles, Register Vehicle), Active Jobs, Earnings Report, My Ratings, and My Profile.
- **`superAdminNavItems`:** Dashboard, Driver Verification (Pending Applications), Fare Control, Review Moderation, Revenue Ledgers, and Global Settings.

## Core Modules & Frontend Features

| Module | Key Files | Highlights |
| :--- | :--- | :--- |
| Authentication & Role Routing | `Login.jsx`, `Register.jsx`, `AppRouter.jsx`, `PublicRoute.jsx`, `RoleRoute.jsx`, `PrivateRoute.jsx` | Role-toggle registration (`CUSTOMER` / `DRIVER` with conditional driving license field), `dashdrive_user` session storage, and role-based route gating. |
| Booking & Dispatch UI | `RequestRide.jsx`, `BookingHistory.jsx`, `DriverJobs.jsx`, `CustomerDashboard.jsx`, `DriverDashboard.jsx` | Passenger ride request/history views and active job console for drivers. |
| Vehicle & Fleet UI | `VehicleList.jsx`, `AddVehicleForm.jsx` | Driver vehicle listing and registration workflow. |
| Pricing & Fare UI | `FareEstimator.jsx`, `AdminPricing.jsx` | Passenger fare estimation and admin rate table control. |
| Payment & Billing UI | `PaymentCheckout.jsx`, `PaymentHistory.jsx`, `AdminPayments.jsx` | Checkout flow, customer billing history, and admin payment ledger management. |
| Review & Safety Assessment UI | `SubmitReview.jsx`, `MyReviews.jsx`, `DriverReviews.jsx`, `AdminReviews.jsx` | Polymorphic `STANDARD` (1–5 star rating) vs `SAFETY` (violation report) submission toggle, passenger edit modal and deletion, driver approved-ratings grid, admin approval/rejection moderation table, and live `Test OOP Concept` execution button wired to `/api/assessments/{id}/trigger-rule`. |

## Backend API Integration

Confirmed API calls use Axios against the hardcoded local base URL `http://localhost:8080`. Ensure the backend server is running before using authenticated or data-driven views.

### Auth Endpoints (Verified in `Login.jsx` & `Register.jsx`)

| Action | Method & Endpoint | Payload / Parameters |
| :--- | :--- | :--- |
| Register account | `POST /api/users/register` | JSON body: `{ name, email, password, phoneNumber, role, licenseNumber }` |
| Sign in | `POST /api/users/login` | Query params: `email`, `password` |

### Review & Safety Endpoints (Verified in `src/Pages/Reviews/*.jsx`)

| Component | Method & Endpoint | Purpose |
| :--- | :--- | :--- |
| `SubmitReview.jsx` | `POST /api/assessments/submit` | Submit `StandardReview` or `SafetyReport` payload |
| `MyReviews.jsx` | `GET /api/assessments/passenger/{passengerId}` | Load current passenger's submitted reviews |
| `MyReviews.jsx` | `PUT /api/assessments/edit/{id}` | Edit comments, rating, or violation type |
| `MyReviews.jsx` | `DELETE /api/assessments/admin/{id}` | Delete a review record |
| `DriverReviews.jsx` | `GET /api/assessments/driver/{driverId}` | Load approved ratings for the signed-in driver |
| `AdminReviews.jsx` | `GET /api/assessments/admin/all` | Load all review and safety report records |
| `AdminReviews.jsx` | `PUT /api/assessments/admin/{id}/visibility?status={status}` | Set moderation status (`APPROVED` / `REJECTED`) |
| `AdminReviews.jsx` | `GET /api/assessments/{id}/trigger-rule` | Execute backend polymorphic `processAssessment()` check |

The Booking, Vehicle, Pricing, and Payment pages integrate with their corresponding backend controllers (`/api/bookings`, `/api/vehicles`, `/api/pricing`, and `/api/payments`) documented in the [backend repository](https://github.com/Ravindukavi/sliit-y1s2-oop-taxi-booking-backend).

## Project Structure

Core confirmed files based on repository structure, configuration, and `src/Routes/AppRouter.jsx` imports:

~~~text
sliit-y1s2-oop-taxi-booking-frontend/
├── public/
├── src/
│   ├── main.jsx
│   ├── index.css
│   ├── config/
│   │   └── navigation.js
│   ├── layout/
│   │   └── MainLayout.jsx
│   ├── Routes/
│   │   ├── AppRouter.jsx
│   │   ├── PrivateRoute.jsx
│   │   ├── PublicRoute.jsx
│   │   └── RoleRoute.jsx
│   └── Pages/
│       ├── Auth/
│       │   ├── Login.jsx
│       │   └── Register.jsx
│       ├── Bookings/
│       │   ├── BookingHistory.jsx
│       │   ├── DriverJobs.jsx
│       │   └── RequestRide.jsx
│       ├── Dashboard/
│       │   ├── CustomerDashboard.jsx
│       │   ├── DriverDashboard.jsx
│       │   └── SuperAdminDashboard.jsx
│       ├── NotFound/
│       │   └── NotFound.jsx
│       ├── Payments/
│       │   ├── AdminPayments.jsx
│       │   ├── PaymentCheckout.jsx
│       │   └── PaymentHistory.jsx
│       ├── Pricing/
│       │   ├── AdminPricing.jsx
│       │   └── FareEstimator.jsx
│       ├── Reviews/
│       │   ├── AdminReviews.jsx
│       │   ├── DriverReviews.jsx
│       │   ├── MyReviews.jsx
│       │   └── SubmitReview.jsx
│       └── Vehicles/
│           ├── AddVehicleForm.jsx
│           └── VehicleList.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
~~~

## Prerequisites

- **Node.js** `>=20.19.0` (or `>=22.12.0`, required by Vite 7) and **npm**
- **Git**
- Running **Dash Drive Backend API** on `http://localhost:8080` (with MySQL active)

## Getting Started

1. **Clone the repository**

   ~~~bash
   git clone https://github.com/Ravindukavi/sliit-y1s2-oop-taxi-booking-frontend.git
   cd sliit-y1s2-oop-taxi-booking-frontend
   ~~~

2. **Install dependencies**

   ~~~bash
   npm install
   ~~~

3. **Start the development server**

   ~~~bash
   npm run dev
   ~~~

4. **Open the application**

   Vite runs on its default local URL (`http://localhost:5173`) unless overridden. Ensure the Spring Boot backend is running on `http://localhost:8080` before signing in.

## Available Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Bundle production assets into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across JS/JSX source files |

## Troubleshooting

- **Network Errors / Failed Requests:** Confirm the backend Spring Boot service is listening on `http://localhost:8080` and MySQL is running.
- **`index.html` Stylesheet 404 Warning:** `index.html` links `/src/style.css`, whereas Tailwind CSS v4 is configured via `@import "tailwindcss";` in `src/index.css`. Confirm `src/index.css` is imported in `src/main.jsx` and remove the `/src/style.css` link if that file does not exist.
- **Node Version Error on `npm run dev`:** Upgrade Node.js to `20.19.0+` or `22.12.0+` to satisfy Vite 7 requirements.
- **Port `5173` Already in Use:** Vite automatically picks the next free port (or pass `-- --port 5174`).

## Known Gaps & Production Hardening Notes

This frontend is scoped as a Year 1 academic application. The following items are documented for future hardening and refactoring:

- **`SUPER_ADMIN` Redirect Logic:** `PublicRoute.jsx` and `RoleRoute.jsx` currently fall back to `/customer/dashboard` for any role other than `DRIVER`. Add an explicit branch for `SUPER_ADMIN` -> `/admin/dashboard` to prevent mismatched redirects.
- **Unwired Sidebar Links:** `src/config/navigation.js` includes links to `/profile` (Customer and Driver), `/payments` (Driver Earnings Report), and `/admin/settings` (Super Admin Global Settings) that do not currently have matching routes in `AppRouter.jsx` and resolve to `NotFound`.
- **Unused Route Guard:** `src/Routes/PrivateRoute.jsx` is present but unused in `AppRouter.jsx` because `RoleRoute.jsx` handles both authentication and role checks.
- **Hardcoded API Base URL & Auth Handling:** Replace hardcoded `http://localhost:8080` strings with a centralized Axios instance reading `import.meta.env.VITE_API_BASE_URL`. Move login credentials from query parameters to a JSON request body over HTTPS with server-side JWT/session authentication instead of relying solely on `localStorage["dashdrive_user"]`.
- **Passenger Delete Route Separation:** `MyReviews.jsx` currently calls `DELETE /api/assessments/admin/{id}`. Once server-side authorization is introduced, expose a dedicated passenger-scoped delete endpoint that verifies ownership.
- **Effect Dependencies:** `MyReviews.jsx` and `SubmitReview.jsx` parse `user` from `localStorage` on every render and include `user` in the `useEffect` dependency array; memoize or read `user?.id` inside the effect to avoid redundant requests/re-renders.

## Team & Academic Context

- **Institution:** Sri Lanka Institute of Information Technology (SLIIT) — Matara Center
- **Program:** B.Sc. (Hons) in Information Technology
- **Module:** SE1020 — Object-Oriented Programming (February 2026 – May 2026)
- **Group:** Group 23 (`MTR-Y1S2-WD023`)

| Student ID | Name | Assigned Module |
| :--- | :--- | :--- |
| IT25103903 | Paramananda S.B. | User & Admin Management |
| IT25103900 | Wickramasinghe R.K. | Booking & Dispatch Management |
| IT25103896 | Dhananjaya D.L.J. | Vehicle & Fleet Management |
| IT25103897 | Dewmini N.V.C. | Payment & Billing Management |
| IT25103899 | Dilasha J.A. | Pricing & Fare Configuration |
| IT25103898 | Sachinthya K.N.G.T. | Review & Safety Assessment |
