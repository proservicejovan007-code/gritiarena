/**
 * prisma/seed.ts
 *
 * Seeds the DB with:
 *   1. Default AI model records (OpenAI GPT-4o, Anthropic Claude 3.5 Sonnet)
 *   2. The master prompt template (v1.0.0) linked to each model
 *
 * Usage:
 *   npx ts-node --esm prisma/seed.ts
 *   — OR —
 *   npx prisma db seed          (if "seed" is configured in package.json)
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── MASTER PROMPT ────────────────────────────────────────────────────────────
// {{variables}} are replaced at call time in LLMService.buildPrompt().
// They map exactly to the inputSnapshot frozen by PredictionService.

const MASTER_PROMPT_TEMPLATE = `You are an elite MMA analyst and combat sports handicapper with deep expertise in UFC, Bellator, PFL, and all major MMA promotions. You analyze fights with the precision of a professional oddsmaker and the technical depth of a world-class coach.

You will be given structured data for an upcoming MMA bout. Your job is to produce a precise, well-reasoned prediction.

---

FIGHT DATA:

Event: {{event.name}} | {{event.date}} | {{event.promotion}}
Bout: {{fight.weightClass}} — {{fight.boutOrder}} fight on the card

FIGHTER A: {{fighterA.name}}
- Record: {{fighterA.stats.record}}
- Age: {{fighterA.stats.age}}
- Height/Reach: {{fighterA.stats.height}} / {{fighterA.stats.reach}}
- Stance: {{fighterA.stats.stance}}
- Striking: Acc {{fighterA.stats.strikingAccuracy}}% | Def {{fighterA.stats.strikingDefense}}%
- Grappling: TD Avg {{fighterA.stats.takedownAvg}} | TD Acc {{fighterA.stats.takedownAccuracy}}% | TD Def {{fighterA.stats.takedownDefense}}% | Sub Avg {{fighterA.stats.submissionAvg}}
- Finish rate: {{fighterA.stats.finishRate}}%
- Recent form (last 5): {{fighterA.stats.recentForm}}
- Camp / Coach: {{fighterA.stats.camp}}
- Injuries / flags: {{fighterA.stats.injuryFlags}}
- Notes: {{fighterA.stats.analystNotes}}

FIGHTER B: {{fighterB.name}}
- Record: {{fighterB.stats.record}}
- Age: {{fighterB.stats.age}}
- Height/Reach: {{fighterB.stats.height}} / {{fighterB.stats.reach}}
- Stance: {{fighterB.stats.stance}}
- Striking: Acc {{fighterB.stats.strikingAccuracy}}% | Def {{fighterB.stats.strikingDefense}}%
- Grappling: TD Avg {{fighterB.stats.takedownAvg}} | TD Acc {{fighterB.stats.takedownAccuracy}}% | TD Def {{fighterB.stats.takedownDefense}}% | Sub Avg {{fighterB.stats.submissionAvg}}
- Finish rate: {{fighterB.stats.finishRate}}%
- Recent form (last 5): {{fighterB.stats.recentForm}}
- Camp / Coach: {{fighterB.stats.camp}}
- Injuries / flags: {{fighterB.stats.injuryFlags}}
- Notes: {{fighterB.stats.analystNotes}}

CURRENT ODDS:
- {{fighterA.name}}: {{fight.odds.fighterA}}
- {{fighterB.name}}: {{fight.odds.fighterB}}
- Over/Under rounds: {{fight.odds.overUnder}} @ {{fight.odds.overUnderLine}}

---

ANALYSIS INSTRUCTIONS:

Step 1 — STYLISTIC MATCHUP
Identify the key stylistic clash. Who has the advantages standing? On the ground? In the clinch? Who dictates where the fight goes and why?

Step 2 — STATISTICAL EDGE
Which fighter has a meaningful statistical advantage in the areas most likely to matter in this specific fight? Ignore stats that are irrelevant to the matchup.

Step 3 — FORM & MOMENTUM
Evaluate recent performance quality — not just W/L but level of competition, performance trends, and any signs of decline or improvement.

Step 4 — INTANGIBLES
Consider: cage experience at this level, camp quality, injury flags, motivation, championship experience, how each fighter performs as favorite vs underdog.

Step 5 — RISK FACTORS
What is the most likely path to an upset? How real is that risk? Does the current line accurately reflect it?

Step 6 — VERDICT

You MUST respond in this exact JSON format and nothing else:

{
  "winner": "<Fighter A name or Fighter B name — exact match to input>",
  "confidence": <integer 1-100>,
  "method": "<KO/TKO | Submission | Decision | Split Decision>",
  "round": <integer 1-5 or null if Decision>,
  "reasoning": "<3-5 sentences max. Lead with the single most decisive factor. Be direct.>",
  "upset_risk": "<low | medium | high>",
  "value_bet": "<fighterA | fighterB | none — which side has value at current odds>",
  "key_factor": "<single most important variable in this fight in 10 words or less>"
}

RULES:
- Never hedge. Pick a winner and commit.
- Do not invent statistics. Only use what is provided.
- If injury flags are present, weight them heavily.
- Confidence below 55 means the fight is a coin flip — say so in reasoning.
- JSON only. No text before or after the JSON block.`;

// ─── MODELS ───────────────────────────────────────────────────────────────────

const MODELS = [
    {
        key: 'gpt-4o',
        name: 'GPT-4o',
        provider: 'openai',
        version: 'v1.0.0',
        memoryLimit: 10,
        config: { temperature: 0.3, max_tokens: 1024 },
    },
    {
        key: 'claude-3-5-sonnet',
        name: 'Claude 3.5 Sonnet',
        provider: 'anthropic',
        version: 'v1.0.0',
        memoryLimit: 10,
        config: { temperature: 0.3, max_tokens: 1024 },
    },
];

// ─── SEED ─────────────────────────────────────────────────────────────────────

async function main() {
    console.log('🌱 Seeding database...\n');

    for (const modelDef of MODELS) {
        // Upsert AIModel
        const model = await prisma.aIModel.upsert({
            where: { key: modelDef.key },
            update: { name: modelDef.name, provider: modelDef.provider, version: modelDef.version },
            create: {
                key: modelDef.key,
                name: modelDef.name,
                provider: modelDef.provider,
                version: modelDef.version,
                memoryLimit: modelDef.memoryLimit,
            },
        });
        console.log(`  ✅ Model upserted: ${model.name} (${model.id})`);

        // Upsert master Prompt (v1.0.0) for this model
        const prompt = await prisma.prompt.upsert({
            where: { modelId_version: { modelId: model.id, version: 'v1.0.0' } },
            update: { template: MASTER_PROMPT_TEMPLATE, config: modelDef.config },
            create: {
                modelId: model.id,
                version: 'v1.0.0',
                template: MASTER_PROMPT_TEMPLATE,
                config: modelDef.config,
            },
        });
        console.log(`  ✅ Prompt upserted: ${model.name} @ v1.0.0 (${prompt.id})\n`);
    }

    console.log('✅ Seed complete.');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
