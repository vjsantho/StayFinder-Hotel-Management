# StayFinder — Hotel List Page CRUD Application

A full-stack Hotel List Page CRUD web application built with React, Redux Toolkit, Node.js, Express, and PostgreSQL (using native SQL queries via `pg`, without an ORM).

## Tech Stack

- **Frontend:** React 19 (Vite), Redux Toolkit, React Router DOM, Axios, React Helmet Async, Leaflet (OpenStreetMap), CSS
- **Backend:** Node.js, Express, PostgreSQL (`pg`), Multer, CORS, dotenv

## Project Structure

```text
Hotel Management/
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
    ├── public/
    │   └── images/
    └── src/
        ├── app/store.js
        ├── features/hotels/hotelSlice.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── HotelCard.jsx
        │   ├── HotelForm.jsx
        │   ├── Pagination.jsx
        │   ├── DeleteSuccessModal.jsx
        │   └── ToastNotification.jsx
        └── pages/
            ├── ExplorePage.jsx
            ├── HotelListPage.jsx
            ├── WishlistPage.jsx
            ├── AddEditHotelPage.jsx
            └── HotelDetailPage.jsx
```

## Features

- **Hotel List Page:** Card layout displaying image (with `alt` tag), title, star rating & review count, category & type tags, coordinates, description snippet, and nightly price.
- **Search, Filter, Sort & Pagination:** Search by title, filter by Related Categories, Hotel Types, Price Range (Min/Max + slider), and Star Ratings, sort by price or top rated, toggle List/Grid views, and paginate using `offset` and `limit`.
- **Explore & Wishlist:** Dedicated `/explore` destination & full-map explorer and `/wishlist` saved favorites persisted in `localStorage`.
- **Add / Edit Hotel Form:** Reusable form component with client & server validation, live image preview, browser Geolocation coordinate helper, and local image storage via Multer.
- **Hotel Detail Page:** Full hotel description, Leaflet + OpenStreetMap location marker, Geolocation distance calculator, and Delete confirmation + success popup & toast notifications.
- **Support Contact:** Interactive footer email modal (`support@stayfinder.com`) with copy and `mailto:` support.
- **SEO:** Dynamic page titles and meta descriptions using `react-helmet-async`.

## Setup & Running Locally

### 1. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and update your PostgreSQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=hotel_management
```

### 2. Setup PostgreSQL Database

Create the database `hotel_management` in PostgreSQL, then initialize the table and seed sample hotels:

```bash
cd backend
npm install
npm run init-db
npm run seed
```

### 3. Run the Backend Server

```bash
cd backend
npm run dev
```

Backend runs at `http://localhost:5000`.

### 4. Run the Frontend App

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check backend and PostgreSQL connection |
| `GET` | `/api/hotels` | List hotels (`search`, `minPrice`, `maxPrice`, `category`, `hotelTypes`, `ratings`, `sortBy`, `offset`, `limit`) |
| `GET` | `/api/hotels/:id` | Get single hotel details |
| `POST` | `/api/hotels` | Create hotel with image upload (`multipart/form-data`) |
| `PUT` | `/api/hotels/:id` | Update hotel details and optionally replace uploaded image |
| `DELETE` | `/api/hotels/:id` | Delete hotel and remove its uploaded image from `backend/uploads/` |
