# Jachai

Jachai is a review platform where people post honest product reviews, companies see the feedback about them, employees moderate the platform, and admins manage it.

## Features

| Role | What they can do |
|---|---|
| **User** | Browse reviews, search by text or `#category`, filter by category, write a review with a star rating |
| **Company** | See reviews about their products, average rating and rating distribution |
| **Employee** | Approve or reject company registrations, view industries and users |
| **Admin** | Dashboard with charts, approve or reject employees, manage industries, view users |

## Tech stack

- **Backend:** NestJS, TypeORM, PostgreSQL, JWT authentication, class-validator
- **Frontend:** Next.js (App Router), React, Tailwind CSS, Recharts, Lucide icons
- **API testing:** Postman (collection in `docs/postman`)

## Run it locally

You need Node.js and PostgreSQL.

### 1. Database
Create an empty PostgreSQL database named `jachai`. The tables are created automatically on the first run.

### 2. Backend
Create `backend/.env` (never commit this file):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=jachai
JWT_SECRET=choose_a_long_random_secret
```

Then:

```bash
cd backend
npm install
npm run start:dev
```

The API runs at `http://localhost:3000`.

### 3. Frontend
Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Then:

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

Open `http://localhost:3001`.

## Testing the API with Postman

1. Import `docs/postman/Jachai API.postman_collection.json`.
2. Run the folder **00 Seed data** once, in order, to create sample data for local development.
3. Every login needs a `role`: `ADMIN`, `USER`, `COMPANY` or `EMPLOYEE`.
4. The folder **11 Negative tests** checks that invalid requests are rejected.

New employees must be approved by an admin, and companies by an employee, before they can log in.

## Project structure

```
backend/    NestJS API (admin, auth, category, comment, company, employee, industry, post, product, users)
frontend/   Next.js app (app/admin, app/employee, app/user, app/company, components, lib)
docs/       Postman collection
```

## Team

# Jachai

Jachai is a review platform where people post honest product reviews, companies see the feedback about them, employees moderate the platform, and admins manage it.

## Features

| Role | What they can do |
|---|---|
| **User** | Browse reviews, search by text or `#category`, filter by category, write a review with a star rating |
| **Company** | See reviews about their products, average rating and rating distribution |
| **Employee** | Approve or reject company registrations, view industries and users |
| **Admin** | Dashboard with charts, approve or reject employees, manage industries, view users |

## Tech stack

- **Backend:** NestJS, TypeORM, PostgreSQL, JWT authentication, class-validator
- **Frontend:** Next.js (App Router), React, Tailwind CSS, Recharts, Lucide icons
- **API testing:** Postman (collection in `docs/postman`)

## Run it locally

You need Node.js and PostgreSQL.

### 1. Database
Create an empty PostgreSQL database named `jachai`. The tables are created automatically on the first run.

### 2. Backend
Create `backend/.env` (never commit this file):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=jachai
JWT_SECRET=choose_a_long_random_secret
```

Then:

```bash
cd backend
npm install
npm run start:dev
```

The API runs at `http://localhost:3000`.

### 3. Frontend
Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Then:

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

Open `http://localhost:3001`.

## Testing the API with Postman

1. Import `docs/postman/Jachai API.postman_collection.json`.
2. Run the folder **00 Seed data** once, in order, to create sample data for local development.
3. Every login needs a `role`: `ADMIN`, `USER`, `COMPANY` or `EMPLOYEE`.
4. The folder **11 Negative tests** checks that invalid requests are rejected.

New employees must be approved by an admin, and companies by an employee, before they can log in.

## Project structure

```
backend/    NestJS API (admin, auth, category, comment, company, employee, industry, post, product, users)
frontend/   Next.js app (app/admin, app/employee, app/user, app/company, components, lib)
docs/       Postman collection
```

## Team

Built by S.M. Nazmul Ahasan, Suzit Datta and Tahmid Hasan.