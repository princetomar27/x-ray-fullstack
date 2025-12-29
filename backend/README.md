# X-Ray Backend

Clean Architecture implementation for the X-Ray debugging system.

## Architecture

```
src/
├── config/          # Configuration (env, logger)
├── core/            # Shared utilities (AppError, Result pattern)
├── features/        # Feature modules (feature-first)
│   └── traces/
│       ├── controllers/  # HTTP request handlers
│       ├── services/     # Business logic
│       ├── repositories/ # Data access layer
│       ├── models/       # Domain entities
│       ├── dtos/         # Data transfer objects
│       └── trace.routes.ts
└── server.ts        # Application entry point
```

## Design Principles

- **Feature-First**: Organized by domain feature (traces) rather than technical layer
- **Dependency Injection**: Services receive dependencies via constructor
- **Separation of Concerns**: Controller → Service → Repository
- **Repository Pattern**: Abstract data access for easy swapping
- **Result Pattern**: Type-safe error handling without exceptions

## API Endpoints

### POST /traces

Create a new trace

```bash
curl -X POST http://localhost:4000/traces \
  -H "Content-Type: application/json" \
  -d '{"id":"trace-1","name":"My Trace","startTime":1234567890,"steps":[]}'
```

### GET /traces

Get all traces

```bash
curl http://localhost:4000/traces
```

### GET /traces/:id

Get a specific trace

```bash
curl http://localhost:4000/traces/trace-1
```

## Running

```bash
# Install dependencies
npm install

# Development
npm run dev

# Build
npm run build

# Production
npm start
```

## Environment Variables

Create a `.env` file:

```
PORT=4000
NODE_ENV=development
```
