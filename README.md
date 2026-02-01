# Event Performance Management System

A **full-stack event performance management system** where administrators can manage events, and performers can book performance slots within defined constraints. This application enforces **role-based access control**, **time-based slot booking**, and **concurrency awareness** to prevent double bookings.

Built with **Node.js, MySQL, and React.js**, following best practices for clean architecture, thin controllers, reusable services, and meaningful error handling.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [System Roles](#system-roles)
4. [Database Schema](#database-schema)
5. [Seeded Users](#seeded-users-for-testing)
6. [.env Configuration](#env-configuration)
7. [API Endpoints](#api-endpoints)
8. [Installation & Setup](#installation--setup)
9. [Usage](#usage)
10. [Testing Concurrency](#testing-concurrency)
11. [Folder Structure](#folder-structure)
12. [Notes](#notes)

---

## Features

### Admin

* Create, edit, and delete events.
* View all events and their bookings.
* Accept or reject performer bookings.
* Enforce maximum slots per day and slot duration rules.

### Performer

* View available events.
* Book performance slots adhering to event rules.
* View their own bookings with statuses: **Pending**, **Accepted**, **Rejected**.

### Booking Rules

* Slot must fall within event start and end datetime.
* Slot duration cannot exceed event's maximum duration.
* Prevent overlapping bookings for the same event.
* Maximum slots per performer per day enforced.
* Default booking status is **Pending**.

### Concurrency Awareness

* Prevent double bookings when multiple performers try to book the same slot simultaneously using transactional handling.

---

## Tech Stack

* **Backend:** Node.js (Express.js)
* **Database:** MySQL
* **Frontend:** React.js
* **Authentication:** JWT-based role management
* **Other:** Axios for API calls, Vite for frontend bundling

---

## System Roles

| Role      | Capabilities                                         |
| --------- | ---------------------------------------------------- |
| Admin     | Manage events, view bookings, accept/reject bookings |
| Performer | View events, book slots, view own bookings           |

---

## Database Schema

### Users

| Column     | Type      |
| ---------- | --------- |
| id         | int       |
| name       | varchar   |
| email      | varchar   |
| password   | varchar   |
| role       | enum      |
| created_at | timestamp |

### Events

| Column            | Type      |
| ----------------- | --------- |
| id                | int       |
| name              | varchar   |
| description       | text      |
| start_datetime    | datetime  |
| end_datetime      | datetime  |
| max_slots_per_day | int       |
| max_slot_duration | enum      |
| created_at        | timestamp |

### Bookings

| Column       | Type      |
| ------------ | --------- |
| id           | int       |
| event_id     | int       |
| performer_id | int       |
| slot_start   | datetime  |
| slot_end     | datetime  |
| status       | enum      |
| created_at   | timestamp |

---

## Seeded Users (For Testing)

The database comes with the following pre-seeded users. These are **created automatically** along with database tables when running the `seed.js` script:

| Name          | Email                                                   | Password   | Role      |
| ------------- | ------------------------------------------------------- | ---------- | --------- |
| Admin User    | [admin@example.com](mailto:admin@example.com)           | admin123   | Admin     |
| Performer One | [performer1@example.com](mailto:performer1@example.com) | performer1 | Performer |
| Performer Two | [performer2@example.com](mailto:performer2@example.com) | performer2 | Performer |

> Use these credentials to log in and explore the system. Admin users can manage events and bookings, while performers can book slots and view their own bookings.

---

## .env Configuration

Create a `.env` file in the **backend root folder** with your database and server credentials. Example:

```
DB_HOST=localhost
DB_USER=appuser
DB_PASSWORD=light@123
DB_NAME=event_system
PORT=3000
JWT_SECRET=2qEuRLN6XXn//JAiWpaWNOyCrvleP6YJepBy5fTushjdBUERifFZK
```

> The system uses this `.env` file to connect to MySQL, configure the server port, and manage JWT authentication.

---

## API Endpoints

### Authentication

| Method | URL             | Description       |
| ------ | --------------- | ----------------- |
| POST   | /api/auth/login | Login and get JWT |

### Events (Admin)

| Method | URL                                  | Description                 |
| ------ | ------------------------------------ | --------------------------- |
| GET    | /api/events/admin/                   | List all events             |
| POST   | /api/events/admin/                   | Create event                |
| PUT    | /api/events/admin/:id                | Edit event                  |
| DELETE | /api/events/admin/:id                | Delete event                |
| GET    | /api/events/admin/:id/bookings/count | Count bookings for an event |

### Bookings

| Method | URL                  | Description                  |
| ------ | -------------------- | ---------------------------- |
| GET    | /api/bookings/admin/ | View all bookings (Admin)    |
| POST   | /api/bookings/       | Create booking (Performer)   |
| GET    | /api/bookings/me     | View my bookings (Performer) |

### Events (Performer)

| Method | URL          | Description           |
| ------ | ------------ | --------------------- |
| GET    | /api/events/ | List available events |

---

## Installation & Setup

### Prerequisites

* Node.js >= 18.x
* MySQL >= 8.x
* npm or yarn

### Backend Setup

1. Navigate to backend:

   ```bash
   cd backend
   ```
2. Install dependencies:

   ```bash
   npm install
   ```
3. Create a `.env` file in the backend root and add your MySQL credentials as shown above.
4. Run the **migration + seeder script**:

   ```bash
   npm run seed
   ```

> This script will automatically **create all necessary database tables** (`users`, `events`, `bookings`) and **seed the initial users**. You do not need to create tables manually.

5. Start the server:

   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to frontend:

   ```bash
   cd frontend
   ```
2. Install dependencies:

   ```bash
   npm install
   ```
3. Start development server:

   ```bash
   npm run dev
   ```
4. Open in browser at `http://localhost:5173` (Vite default).

---

## Usage

* Login as **Admin** or **Performer** using seeded accounts.
* Admin can manage events and bookings via dashboard.
* Performers can view events and book slots respecting event constraints.
* Bookings show live status updates (**Pending → Accepted/Rejected**).

---

## Testing Concurrency

* A test script `tests/test-concurrency.js` ensures that multiple performers trying to book the same slot simultaneously will not cause overlapping bookings.
* Run:

  ```bash
  node tests/test-concurrency.js
  ```

---

## Folder Structure

```
   backend/
   ├── config/          # DB config
   ├── controllers/     # Thin controllers
   ├── middleware/      # Auth & role middleware
   ├── routes/          # API routes
   ├── services/        # Business logic
   ├── seeders/         # DB seeds + migrations
   ├── tests/           # Concurrency & unit tests
   frontend/
   ├── src/api/         # Axios client
   ├── src/pages/       # React pages
   ├── src/components/  # UI components
   ├── src/styles/      # CSS
   ├── main.jsx         # Entry point
```

---

## Notes

* Enforces **JWT authentication** and **role-based access control**.
* **Thin controllers** and **reusable services** for maintainable code.
* Proper **HTTP status codes** and **meaningful error messages**.
* **Migration + seeder integrated** for production-ready initialization.
