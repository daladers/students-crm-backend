# Students CRM Backend

A backend service for managing educational groups and students.

**Tech Stack:** NestJS · TypeScript · PostgreSQL · Prisma · Axios

---

## Project Structure

```
src/
├── filters/
│   └── all-exceptions.filter.ts   # Centralized error handling
├── groups/
│   ├── dto/
│   │   ├── create-group.dto.ts
│   │   └── add-student.dto.ts
│   ├── groups.controller.ts
│   ├── groups.module.ts
│   ├── groups.service.ts
│   └── groups.service.spec.ts     # Unit tests
├── students/
│   ├── dto/
│   │   └── create-student.dto.ts
│   ├── students.controller.ts
│   ├── students.module.ts
│   └── students.service.ts
├── external/
│   ├── external.controller.ts
│   ├── external.module.ts
│   └── external.service.ts        # Proxy + Cache
├── prisma/
│   ├── prisma.module.ts
│   └── prisma.service.ts
├── app.module.ts
└── main.ts
prisma/
└── schema.prisma
```

The architecture follows the **controller → service → prisma** pattern. Business logic is strictly located in services, while controllers handle routing, DTO validation, and Swagger documentation.

---

## Framework Selection Justification

**NestJS** was chosen for the following reasons:

- **Architecture**: Out-of-the-box modular structure (module/controller/service) facilitates maintainability.
- **Dependency Injection**: Built-in DI container simplifies testing and promotes loose coupling.
- **Validation**: `ValidationPipe` combined with `class-validator` decorators ensures robust data integrity.
- **TypeScript**: First-class support for TypeScript provides excellent developer experience and code safety.

---

## Available Scripts

### Database (Prisma)
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Create and apply migrations (Dev)
- `npm run prisma:studio` - Open Prisma Studio GUI
- `npx prisma db seed` - Seed the database with initial data

### Docker
- `npm run docker:start` - Start the environment in detached mode
- `npm run docker:stop` - Shut down the environment
- `npm run docker:seed` - Run the database seed inside the Docker container
- `npm run docker:rebuild` - Force rebuild and restart containers

### Development
- `npm run start:dev` - Component-based start in watch mode
- `npm run format` - Format code using Prettier
- `npm run lint` - Run ESLint check
- `npm run build` - Compile the project for production

### Testing
- `npm test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests

---

## API Endpoints

| Method | URL | Description |
|-------|-----|-------------|
| `POST` | `/groups` | Create an educational group |
| `GET` | `/groups` | List all groups |
| `GET` | `/groups/active` | List active groups (SQL aggregation) |
| `GET` | `/groups/:id` | Get group details by UUID |
| `POST` | `/groups/:groupId/students` | Add a student to a group |
| `POST` | `/students` | Create a new student |
| `GET` | `/students` | List all students |
| `GET` | `/external/courses` | Fetch external courses (Proxy + Cache) |

---

## Active Groups Business Logic

`GET /groups/active` is implemented using **SQL aggregation** (`$queryRaw`) as per requirements:
- Filters groups where `startDate <= CURRENT_DATE`.
- Calculates student count using `COUNT` and `GROUP BY`.
- The `HAVING COUNT(...) >= 5` clause ensuring groups have at least 5 students.
In-memory filtering is **forbidden** and not utilized.

---

## Integration & Caching

`GET /external/courses` acts as a proxy to an external API (fakestoreapi.com).

**Implementation:**
- **Transformation**: Raw API response is transformed into `{ id, title, price }` format.
- **Caching**: Uses an in-memory storage with a **5-minute TTL**.
- **Fault Tolerance**: If the external API is down but valid cache exists, the system returns stale data. If no cache is available and the API fails, it returns **503 Service Unavailable**.
- **Timeout**: Strict **3-second timeout** for external requests.
- **Logging**: All external API failures are logged via NestJS `Logger`.

---

## Environment Variables

| Variable | Example | Description |
|--------|---------|------|
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `PORT` | `3001` | Server port |
| `EXTERNAL_API_URL` | `https://...` | External API endpoint |

---

## Setup Instructions

```bash
# Copy .env.example to .env and configure it
cp .env.example .env
```

### Using Docker (Recommended)
```bash
docker-compose up --build

# Optional: Seed Container's Database
npm run docker:seed
```
This command starts PostgreSQL, runs migrations, and launches the application on port 3001.

### Local Installation
```bash
# 1. Install dependencies
npm install

# 2. Database Setup
npm run prisma:migrate

# 3. Run Application
npm run start:dev

# Optional: Seed Database
npx prisma db seed
```

### Run Tests
```bash
npm test
```

---

## Known Issues

### `npm install` fails on Windows with Prisma preinstall error

**Symptom:** Running `npm install` from a clean (empty) `node_modules` directory fails with:

```
npm error │  Prisma only supports Node.js versions 20.19+, 22.12+, 24.0+.  │
npm error │  Please upgrade your Node.js version.                           │
```

This occurs even when the installed Node.js version is within the supported range (e.g. v24.12.x).

**Root cause:** A Windows-specific npm bug. When npm bootstraps a fresh install, it spawns Prisma's preinstall script via `cmd.exe /d /s /c`. The `/d` flag disables registry-based `AutoRun` entries, which can cause the Node.js version reported inside the script to not match the one in the current shell, making Prisma's version check fail.

**Workaround:** Use a two-step install:

```powershell
# Step 1: install all packages without running lifecycle scripts
npm install --ignore-scripts

# Step 2: re-run install normally — packages already exist, scripts succeed
npm install
```
