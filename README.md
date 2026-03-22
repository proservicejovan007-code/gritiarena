# AI MMA Picks Competition Engine

## System Architecture

Specialized internal prediction platform for MMA event forecasting with immutability, audit trails, and multi-model AI support.

- **Frontend**: React 18 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Fastify + TypeScript + Prisma ORM
- **Database**: PostgreSQL
- **State Management**: Zustand
- **AI Integration**: Multi-provider LLM pipeline (OpenAI, Anthropic)

---

## Backend Stack

| Layer | Tech |
|---|---|
| Framework | Fastify (Node.js) |
| Language | TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| API Docs | Swagger @ `/docs` |
| Validation | Zod |

---

## Database Setup

### Quick Start

```bash
# 1. Start PostgreSQL (Docker)
docker run --name war-engie-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=war_engie \
  -p 5432:5432 -d postgres:13

# 2. Install backend dependencies
cd backend && npm install

# 3. Run migrations
npx prisma migrate dev --name init
npx prisma generate

# 4. Seed default models + master prompt
npx ts-node --esm prisma/seed.ts

# 5. Start backend (port 3000)
npm run dev
```

### Environment Variables

Create `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/war_engie"
PORT=3000
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."
```

---

## Database Models

| Model | Purpose |
|---|---|
| `Fighter` | Athlete profiles. `stats` is JSONB — flexible per promotion |
| `Event` | MMA event (UFC, PFL, etc.) with status: UPCOMING / LOCKED / COMPLETED |
| `Fight` | Individual matchup. Stores moneylines and actual results after event |
| `AIModel` | LLM configuration (provider, key, memory limit) |
| `Prompt` | Versioned prompt templates. Master prompt is v1.0.0 |
| `PredictionBatch` | Single "Run Arena" execution — one official run per event |
| `Prediction` | Immutable prediction record with input snapshot |
| `AccuracyMetric` | Correct picks % per event/model — auto-calculated |
| `ROIMetric` | Profit/loss tracking per event/model |
| `AuditLog` | Full action history |
| `SystemLog` | Internal system events |

---

## Master Prompt System

The master prompt template lives in the `Prompt` table, seeded at `v1.0.0` for each model.

**Prompt flow:**
1. `PredictionService.runBatch()` fetches the prompt template from DB
2. Fighter stats + event/fight context are frozen into an `inputSnapshot` (JSONB)
3. `LLMService.buildPrompt()` interpolates all `{{variable}}` placeholders from the snapshot
4. Filled prompt is sent to the LLM provider
5. JSON response is parsed directly into the `Prediction` record

**Template variables** (all resolved from `inputSnapshot`):

| Variable | Source |
|---|---|
| `{{event.name}}`, `{{event.date}}`, `{{event.promotion}}` | Event record |
| `{{fight.weightClass}}`, `{{fight.boutOrder}}`, `{{fight.odds.*}}` | Fight record |
| `{{fighterA.name}}`, `{{fighterB.name}}` | Fighter record |
| `{{fighterA.stats.record}}`, `{{fighterA.stats.age}}`, etc. | `Fighter.stats` JSONB |
| `{{fighterA.stats.injuryFlags}}` | Written by agent scraper when intel updates arrive |
| `{{fighterA.stats.analystNotes}}` | Hook for future intelligence layer |

**Fighter.stats JSONB shape** (expected fields):
```json
{
  "record": "28-3-0",
  "age": 29,
  "height": "5'11\"",
  "reach": "74\"",
  "stance": "Orthodox",
  "strikingAccuracy": 48,
  "strikingDefense": 62,
  "takedownAvg": 3.2,
  "takedownAccuracy": 41,
  "takedownDefense": 78,
  "submissionAvg": 0.8,
  "finishRate": 65,
  "recentForm": "W W W L W",
  "camp": "American Top Team",
  "injuryFlags": "Shoulder surgery Oct 2024 — cleared",
  "analystNotes": "Looked slow in UFC 305 — chin questions after KO loss"
}
```

---

## Prediction Output Fields

The master prompt returns JSON. All fields map to `Prediction` columns:

| Field | Type | Column |
|---|---|---|
| `winner` | string | `winner` |
| `confidence` | int 1–100 | `confidence` |
| `method` | KO/TKO \| Submission \| Decision \| Split Decision | `method` |
| `round` | int 1–5 \| null | *(not stored — in reasoning)* |
| `reasoning` | string (3–5 sentences) | `reasoning` |
| `upset_risk` | low \| medium \| high | `upset_risk` |
| `value_bet` | fighterA \| fighterB \| none | `value_bet` |
| `key_factor` | string ≤10 words | `key_factor` |

---

## Wiring Real LLM Calls

The live implementation hook is in `backend/src/services/llm.service.ts`.

To activate:
1. `npm install openai @anthropic-ai/sdk` in `/backend`
2. Uncomment the provider blocks inside `LLMService.predict()`
3. Delete the mock block below them
4. Ensure `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` are set in `.env`

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/fighters` | List all fighters |
| GET | `/api/fighters/:id` | Single fighter |
| GET | `/api/fighters/search?q=` | Search by name |
| GET | `/api/arena/events` | List all events |
| GET | `/api/arena/fights/:eventId` | Fights for an event |
| GET | `/api/arena/predictions/:eventId` | Predictions for an event |
| POST | `/api/arena/run` | Run a prediction batch |
| GET | `/api/arena/history` | Full prediction history |
| GET | `/api/arena/batches/:batchId` | Batch details |
| GET | `/api/admin/models` | List AI models |

Full interactive docs: `http://localhost:3000/docs`

---

## Frontend Pages

| Route | Page | Status |
|---|---|---|
| `/` | Predictions | ✅ Wired to backend |
| `/history` | Prediction Ledger | ⚠️ Still using MOCK_HISTORY |
| `/fighters` | Fighter Profiles | ✅ Wired to backend |
| `/admin` | Admin Control | ⚠️ Logs/Memory still mocked |

---

## Key Integrity Rules

- **One official run per event** — enforced by unique index on `(event_id, is_official)` in `prediction_batches`
- **Locked events** — backend rejects all writes once `event.status = LOCKED`
- **Immutable snapshots** — `Prediction.inputSnapshot` freezes fighter stats at prediction time; never re-called on render
- **Audit trail** — all significant actions logged to `AuditLog`

---

Copyright © 2026. All rights reserved.

