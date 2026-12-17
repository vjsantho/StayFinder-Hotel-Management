<h1 align="center">StayFinder Hotel Management</h1>

<p align="center"><strong>A full-stack hotel listing and CRUD workspace built with React, Redux Toolkit, Express, and PostgreSQL.</strong></p>

<p align="center">Users explore destinations on an interactive map, filter stays by category, hotel type, price, and ratings, manage listings with image uploads, and save favorites to a wishlist.</p>

## Overview

StayFinder is a responsive Single Page Application (SPA) backed by a REST API and PostgreSQL database using native SQL queries (`pg`) without an ORM. Hotel records—including title, description, category, hotel type, nightly price, rating, coordinates, and locally uploaded images—are stored in PostgreSQL, while uploaded photos are saved and served directly from the Node.js server via Multer.

## Architecture

```mermaid
flowchart LR
    Browser["Browser (React + Vite SPA)"] --> Router["React Router DOM"]
    Router --> ListView["Hotel List / Explore / Wishlist"]
    Router --> FormView["Reusable Add / Edit Form"]
    Router --> DetailView["Detail Page + Leaflet Map"]
    ListView --> Redux["Redux Toolkit (hotelSlice)"]
    FormView --> Redux
    DetailView --> Redux
    Redux -->|"Axios (JSON & FormData)"| Express["Express API (/api/hotels)"]
    Express --> Multer["Multer Uploads (backend/uploads)"]
    Express --> DB[("PostgreSQL (hotels)")]
```

## Features

- **Hotel List & Grid Views:** Responsive card layout showing hotel photo (with `alt` tag), star rating and review count, category and hotel type pills, coordinates, description snippet, and nightly price.
- **Search, Filters, Sorting & Pagination:** Filter by title search, Related Categories, Hotel Types, Price Range (slider + min/max inputs), and Star Ratings (`5★` to `2★`), sort by price or top rated, and paginate using `offset` and `limit` (`5` per page).
- **Explore Page (`/explore`):** Destination mood cards and a full-catalog interactive Leaflet + OpenStreetMap map with clickable hotel markers.
- **Wishlist (`/wishlist`):** Save and remove favorite hotels using heart toggles persisted in `localStorage`.
- **Reusable Add / Edit Form (`/add`, `/edit/:id`):** Client and server validation, live image upload preview, browser Geolocation coordinate helper, and local file storage via Multer.
- **Hotel Detail Page (`/hotels/:id`):** Full property details, interactive Leaflet map, Geolocation distance calculation, and delete confirmation with success modal and toast notifications.
- **SEO & Support:** Dynamic `<title>` and `<meta>` tags via `react-helmet-async`, plus an interactive footer email contact modal.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Redux Toolkit, React Redux, React Router DOM, Axios, React Helmet Async, Leaflet (OpenStreetMap), CSS |
| **Backend** | Node.js, Express 5, PostgreSQL (`pg` native SQL), Multer, CORS, dotenv |
| **Database** | PostgreSQL 17 (`hotel_management` database, `hotels` table) |

## Project Structure

```text
Hotel Management/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── db.js
│   ├── initDb.js
│   ├── seed.js
│   ├── schema.sql
│   ├── server.js
│   ├── routes/
│   │   └── hotelRoutes.js
│   └── uploads/
└── frontend/
    ├── index.html
    ├── package.json
    ├── public/
    │   ├── favicon.svg
    │   └── images/
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        ├── app/store.js
        ├── features/hotels/hotelSlice.js
        ├── components/
        │   ├── DeleteSuccessModal.jsx
        │   ├── Footer.jsx
        │   ├── HotelCard.jsx
        │   ├── HotelForm.jsx
        │   ├── Navbar.jsx
        │   ├── Pagination.jsx
        │   └── ToastNotification.jsx
        └── pages/
            ├── AddEditHotelPage.jsx
            ├── ExplorePage.jsx
            ├── HotelDetailPage.jsx
            ├── HotelListPage.jsx
            └── WishlistPage.jsx
```

## Database Schema

Table: `hotels` in `hotel_management`

| Column | Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` |
| `title` | `VARCHAR(255)` | `NOT NULL` |
| `description` | `TEXT` | `NOT NULL` |
| `latitude` | `DOUBLE PRECISION` | `NOT NULL` |
| `longitude` | `DOUBLE PRECISION` | `NOT NULL` |
| `price` | `NUMERIC(10, 2)` | `NOT NULL` |
| `category` | `VARCHAR(100)` | `NOT NULL DEFAULT 'City Boutique'` |
| `hotel_type` | `VARCHAR(100)` | `NOT NULL DEFAULT 'Boutique Hotel'` |
| `rating` | `NUMERIC(2, 1)` | `NOT NULL DEFAULT 4.5` |
| `review_count` | `INTEGER` | `NOT NULL DEFAULT 24` |
| `image_path` | `VARCHAR(500)` | `NOT NULL` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verify Express and PostgreSQL connectivity |
| `GET` | `/api/hotels` | Fetch paginated hotels (`search`, `minPrice`, `maxPrice`, `category`, `hotelTypes`, `ratings`, `sortBy`, `offset`, `limit`) |
| `GET` | `/api/hotels/:id` | Fetch a single hotel by ID |
| `POST` | `/api/hotels` | Create a hotel with validation and image upload (`multipart/form-data`) |
| `PUT` | `/api/hotels/:id` | Update hotel fields, optionally replace image, and delete old uploaded file |
| `DELETE` | `/api/hotels/:id` | Delete hotel record and remove associated uploaded image from disk |

## Setup & Running Locally

### 1. Configure Backend Environment

Copy `backend/.env.example` to `backend/.env` and update your PostgreSQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=hotel_management
```

### 2. Initialize & Seed PostgreSQL

Create the `hotel_management` database in PostgreSQL, then run:

```bash
cd backend
npm install
npm run init-db
npm run seed
```

### 3. Start Backend Server

```bash
cd backend
npm run dev
```

Runs at `http://localhost:5000`.

### 4. Start Frontend App

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`.
