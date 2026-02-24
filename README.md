# AI MMA Picks Competition Engine

## System Architecture

The AI MMA Picks Competition Engine is a specialized prediction platform designed for MMA event forecasting with built-in integrity and determinism features. The system consists of:

- **Frontend**: React 18 with TypeScript, Tailwind CSS, and Shadcn UI components
- **Backend**: Fastify with TypeScript and Prisma ORM
- **Database**: PostgreSQL for persistent storage
- **State Management**: Zustand for frontend state management
- **AI Integration**: Structured prediction pipeline with multiple model support

## Backend Stack

- **Framework**: Fastify (Node.js)
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL
- **API Documentation**: Swagger/OpenAPI
- **Validation**: Zod schema validation
- **AI Services**: Custom LLM integration layer

## Database Setup

The system uses PostgreSQL for data persistence with the following key entities:

- **Events**: MMA events with metadata and status tracking
- **Fights**: Individual matchups with betting data
- **Fighters**: Athlete profiles with statistical data
- **PredictionBatches**: Groups of predictions for model runs
- **Predictions**: Individual fight predictions with immutable snapshots
- **AccuracyMetrics**: Automatically calculated accuracy measurements
- **ROIMetrics**: Return on investment calculations
- **AuditLogs**: Complete action tracking

## Migration Instructions

### Prerequisites
- PostgreSQL 12+ installed and running
- Node.js 18+ and Bun/Bun installed

### Setup Steps

1. **Install Dependencies**:
   ```bash
   cd backend
   bun install
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env` and update with your PostgreSQL credentials

3. **Run Database Migration**:
   ```bash
   cd backend
   npx prisma migrate dev --name init
   npx prisma generate
   ```

4. **Start Backend**:
   ```bash
   cd backend
   bun run dev
   ```

5. **Start Frontend**:
   ```bash
   bun run dev
   ```

## Environment Variables

Create a `.env` file in the backend directory with the following:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ai_mma_picks"
PORT=8080
OPENAI_API_KEY="your_openai_api_key"
ANTHROPIC_API_KEY="your_anthropic_api_key"
```

## Testing Mode Instructions

### Backend Testing
1. Start the backend server
2. Access API documentation at `http://localhost:8080/docs`
3. Use the `/api/arena` endpoints to manage events and predictions

### Frontend Testing
1. Start both backend and frontend servers
2. Access the UI at `http://localhost:5173`
3. Use the event selector to switch between events
4. Generate predictions using the "Run Official Predictions" button

### Integrity Testing
1. Create an event with fights
2. Generate official predictions
3. Lock the event to prevent further changes
4. Enter actual results
5. Verify accuracy and ROI calculations
6. Finalize the event to permanently lock metrics

## Deployment Overview

### Production Requirements
- PostgreSQL database instance
- Node.js runtime environment
- SSL certificate for HTTPS
- Reverse proxy (nginx/Apache)
- Process manager (PM2/Docker)

### Build Process
```bash
# Backend build
cd backend
bun run build

# Frontend build
bun run build
```

### Environment Configuration
- Set `NODE_ENV=production` in production environments
- Configure database connection pooling
- Set up monitoring and logging
- Implement backup procedures

### Scaling Recommendations
- Use connection pooling for database connections
- Implement caching for frequently accessed data
- Consider load balancing for high-traffic scenarios
- Monitor database performance and optimize queries

## Key Features

### Integrity Controls
- Immutable prediction snapshots
- Cryptographic event hashing
- Lock enforcement after deadline
- Audit trail for all actions

### Deterministic Operations
- Consistent prediction inputs
- Reproducible results
- Version-controlled prompts
- Fixed model parameters

### Automated Calculations
- Real-time accuracy tracking
- ROI calculations
- Performance metrics
- Statistical analysis

---

Copyright © 2026. All rights reserved.