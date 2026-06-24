# 📚 Government Bookstore Online

**Version:** 1.0.0 | **License:** GPPS

## Overview

The Bookstore Online is a comprehensive, full-stack web application designed to digitize and streamline the operations of a government publications bookstore. The platform provides an elegant, user-friendly interface for customers to browse, search and purchase government publications, while offering administrators powerful tools for inventory management, order processing and analytics.

## Key Features

### Customer Features
- Browse by Category – Reports, Policies, Statute Laws, Law Reports, Indexes, Revision Orders
- Advanced Search – By title, author, ISBN, or category
- Shopping Cart – Add/remove items, update quantities
- Secure Checkout – Customer details, discount calculation
- Order Tracking – View history and current status
- User Authentication – Register, login, profile management
- Responsive Design – Works on all devices

### Admin Features
- Dashboard – Real-time metrics (revenue, sales, orders, inventory)
- Inventory Management – Add, edit, delete
- Order Management – Process orders, update status, cancel
- Analytics – Revenue trends, genre popularity, bestsellers
- User Management – Manage customer accounts
- Low Stock Alerts – Automatic notifications

## Technology Stack

### Frontend
- React.js 18.x – UI framework
- Material-UI (MUI) 5.x – Component library
- React Router DOM 6.x – Navigation
- Chart.js 4.x – Data visualization

### Backend
- Node.js 18.x – Runtime environment
- Express.js 4.x – Web framework
- PostgreSQL 15.x – Database
- Sequelize 6.x – ORM
- JSON Web Token 9.x – Authentication
- Bcryptjs 2.x – Password hashing

## Installation

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v15 or higher)
- npm or yarn

## SeaweedFS Setup

This project supports two SeaweedFS setups:

- Local install without Docker
- Docker-based service via `docker-compose.yml`

### Option 1: Local SeaweedFS install (no Docker)
Use the helper scripts in this repo to install and run SeaweedFS locally. The install scripts use the upstream `seaweedfs/seaweedfs` release assets and fall back to building from source when needed.

Linux/macOS:
```bash
cd gpps
./scripts/install-seaweed.sh
./scripts/run-seaweed.sh
```

Windows PowerShell:
```powershell
cd gpps
.\scripts\install-seaweed.ps1
.\scripts\run-seaweed.ps1
```

Windows Git Bash:
```bash
cd gpps
./scripts/install-seaweed.sh
./scripts/run-seaweed.sh
```

This starts SeaweedFS on `http://localhost:8333`, which matches the backend's default `S3_ENDPOINT`.

### Option 2: Docker compose route
If you prefer Docker, SeaweedFS is configured in `docker-compose.yml` and `.devcontainer/docker-compose.yml`.
The service runs with:

- `chrislusf/seaweedfs:latest`
- S3 gateway port `8333`
- Master/ui port `9333`
- HTTP dashboard port `8080`

The backend can connect to SeaweedFS at `http://seaweedfs:8333` inside Docker compose.

### Option 3: Manual Installation (If scripts fail)
If the automated scripts fail, you can install SeaweedFS manually:
1. Download the latest release for your OS from the [SeaweedFS Releases Page](https://github.com/seaweedfs/seaweedfs/releases).
2. Extract the archive.
3. Create a `.seaweed/bin/` folder in the root of the project if it does not exist.
4. Move the extracted binary (`weed.exe` for Windows, `weed` for macOS/Linux) into the `.seaweed/bin/` folder.
5. Run `npm run seaweed` to start the server.

### Comparison

- Local install: no Docker required, useful if your environment already has Node/Postgres and you want a lightweight SeaweedFS instance.
- Docker route: keeps SeaweedFS isolated in a container and works with the existing compose stack for backend, frontend, and database.
- Manual install: the fail-safe method if local environments block the download scripts.

## API Collection
[gpps_bookstore.postman_collection.json](https://github.com/user-attachments/files/28706461/gpps_bookstore.postman_collection.json)

### Project Setup
```bash
cd gpps
npm install
cp .env for both FE & BE
# Configure .env with your database credentials
npm run dev:all
```

When you run `npm run dev:all`, the repo now checks for a local SeaweedFS install and installs/runs it if needed before starting backend and frontend.

If previous dev services are still running, `npm run dev:all` now attempts to stop them before startup and again after exit.

To manually stop the local development stack at any time:

```bash
npm run stop:dev
```

## Database Management

This project uses `node-pg-migrate` to manage database schemas. 

### Deleting / Resetting the Database (Local Development)
If you pull new code and your database is out of sync, or if you simply want to start fresh and delete the current database, you can drop and recreate the database automatically. The script safely kicks off any hanging connections and re-runs all migrations from scratch.

```bash
cd backend
npm run db:reset
```

> **Note:** If you want to manually delete the database, you can run `psql -U postgres -c "DROP DATABASE bookstore WITH (FORCE);"` but `npm run db:reset` does this for you automatically!

### Seeding the Database
To quickly populate your local development database with dummy users, departments, categories, and test PDF files (which are uploaded to SeaweedFS), run the seed script:
```bash
cd backend
npm run seed
```
This command will first reset the database and then insert the mock data.

### Running Migrations
If you just want to apply new migrations without destroying your data:
```bash
cd backend
npm run migrate up
```

### Creating a New Migration
When adding new tables or columns, do **not** edit `init.sql` directly for incremental changes. Instead, generate a new migration from the root folder:
```bash
npm run migrate:create name-of-your-feature
```
This will create a new timestamped file in `backend/migrations/` where you can write your schema changes.

### Schema Reconciliation Workflow
If you add, remove, or modify fields in the database (e.g., adding a `phoneNumber` to `auth."user"`), you must propagate that change through the stack to keep everything in sync:

1. **Write and Apply the Migration**: Add your schema logic to your new migration file in `backend/migrations/` and run `npm run migrate`.
2. **Update TypeScript Interfaces**: Update the relevant interfaces (e.g., the `User` interface in `backend/src/services/user.service.ts`) so your TypeScript code gets correct type checking.
3. **Update OpenAPI Spec**: Update your Swagger specs in `backend/src/lib/openapi.ts` to include the new properties so the frontend knows about them.
4. **Update Business Logic & SQL**: If your services explicitly select or insert columns (e.g., `SELECT id, name, email`), update those raw SQL queries in your service/controller files to include the new fields.
5. **Update Tests**: Run `npm test` in the backend. Update any mock data payloads in your test files that now require the new fields.

## AUTHENTICATION PROCESS

<img width="3522" height="2445" alt="auth" src="https://github.com/user-attachments/assets/5c3716c1-8057-41a4-ab44-048aad5e70ca" />

### API Endpoints

<img width="661" height="415" alt="image" src="https://github.com/user-attachments/assets/36d61dee-89cb-4178-8302-b5fea2c1d707" />

