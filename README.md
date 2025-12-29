# X-Ray Debugging System

> Inspect the "Why" behind your system's decisions

X-Ray is a debugging system for non-deterministic, multi-step algorithmic pipelines. Unlike traditional logging that shows _what_ happened, X-Ray captures _why_ decisions were made at each step.

## Architecture

This project follows **Clean Architecture** with **Feature-First** organization:

```
x-ray/
├── backend/     # Node.js + Express API (Clean Architecture)
├── frontend/    # Next.js Dashboard (App Router)
└── brain/       # Planning docs & walkthrough
```

### Backend Structure

```
backend/src/
├── config/           # Configuration
├── core/             # Shared utilities (AppError, Result)
├── features/traces/  # Feature module (clean layers)
│   ├── controllers/  # HTTP handlers
│   ├── services/     # Business logic
│   ├── repositories/ # Data access
│   └── models/       # Domain entities
├── sdk/              # X-Ray Client SDK
└── server.ts         # Entry point
```

**Design Principles:**

- Dependency Injection
- Repository Pattern (in-memory → easily swap for DB)
- Result Pattern for error handling
- Feature-first organization

## Quick Start

### 1. Start Backend

```bash
cd backend
npm install
npm start

# API runs on http://localhost:4000
```

### 2. Start Frontend

```bash
cd frontend
npm install
npm run dev

# Dashboard runs on http://localhost:3000
```

### 3. Generate Sample Data

```bash
cd backend
npm run demo
```

Open [http://localhost:3000](http://localhost:3000) to see traces!

## Usage Example

```typescript
import XRayClient from "./sdk/XRayClient";

const xray = new XRayClient();
xray.startTrace("Competitor Selection");

// Record each decision point
const keywords = await xray.recordStep(
  "Generate Keywords",
  async () => {
    const result = await llm.generate(product);
    return {
      output: result,
      reasoning: "Extracted key attributes from product title",
      metadata: { model: "gpt-4" },
    };
  },
  { product }
);

await xray.endTrace(); // Sends to backend
```

## Features

✅ **Clean Architecture**: Proper separation of concerns  
✅ **Feature-First**: Organized by domain, not technical layer  
✅ **Type-Safe**: Full TypeScript  
✅ **Modern Stack**: Next.js 14, React Server Components  
✅ **Beautiful UI**: Dark mode, animations, responsive  
✅ **Extensible**: Swap repository implementations easily

## API Endpoints

- `POST /traces` - Create a new trace
- `GET /traces` - List all traces
- `GET /traces/:id` - Get specific trace

## Documentation

- [`backend/README.md`](./backend/README.md) - Backend architecture details
- [`brain/walkthrough.md`](./brain/565b068b-2604-4b3b-adf6-16249ec637ec/walkthrough.md) - Complete walkthrough
- [`brain/implementation_plan.md`](./brain/565b068b-2604-4b3b-adf6-16249ec637ec/implementation_plan.md) - Architecture decisions

## V2 Roadmap

- [ ] Database persistence (PostgreSQL)
- [ ] DTO validation with Zod
- [ ] Real-time updates via WebSockets
- [ ] Search and filtering
- [ ] Trace comparison view
- [ ] Export functionality
