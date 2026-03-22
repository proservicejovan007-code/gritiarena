import { prisma } from '../lib/db.js';
import { LLMService } from './llm.service.js';
import pLimit from 'p-limit'; // We need to install this or use simple loop

// Limit concurrency to 3 parallel requests to avoid rate limits
const limit = pLimit(3);

export class PredictionService {
    /**
     * Runs a prediction batch for a specific event and model.
     * Sequential-ish execution (max 3 concurrent).
     */
    static async runBatch(eventId: string, modelId: string, promptId: string, isOfficial: boolean = false) {
        // 1. Create Batch Record
        const batch = await prisma.predictionBatch.create({
            data: {
                eventId,
                modelId,
                promptId,
                // NOTE: isOfficial will be added after database migration
                status: 'PROCESSING',
            },
            include: {
                model: true,
                prompt: true,
            }
        });

        console.log(`[Batch ${batch.id}] Started processing event ${eventId} with model ${batch.model.name}`);

        try {
            // 2. Fetch Fights & Fighters
            const fights = await prisma.fight.findMany({
                where: { eventId },
                include: {
                    fighterA: true,
                    fighterB: true,
                }
            });

            if (fights.length === 0) {
                throw new Error('No fights found for this event');
            }

            // 3. Process Fights
            const predictions = await Promise.all(
                fights.map((fight) =>
                    limit(async () => {
                        try {
                            // Create Snapshot (Freeze current stats)
                            const snapshot = {
                                fighterA: fight.fighterA,
                                fighterB: fight.fighterB,
                                timestamp: new Date().toISOString(),
                            };

                            // Call LLM with 45s timeout
                            const result = await Promise.race([
                                LLMService.predict(
                                    fight.fighterA,
                                    fight.fighterB,
                                    batch.prompt.template,
                                    batch.model.key,
                                    snapshot
                                ),
                                new Promise<any>((_, reject) => 
                                    setTimeout(() => reject(new Error('LLM timeout')), 45000)
                                )
                            ]);

                            // Save Prediction (Immutable)
                            await prisma.prediction.create(
                                {
                                data: {
                                    batchId: batch.id,
                                    fightId: fight.id,
                                    winner: result.winner,
                                    method: result.method,
                                    confidence: result.confidence,
                                    reasoning: result.reasoning,
                                    upsetRisk: result.upset_risk,
                                    valueBet:  result.value_bet,
                                    keyFactor: result.key_factor,
                                    inputSnapshot: snapshot, // JSONB
                                },
                            });

                            console.log(`[Batch ${batch.id}] Predicted fight ${fight.id}: ${result.winner}`);
                        } catch (err: any) {
                            console.error(`[Batch ${batch.id}] Failed fight ${fight.id}:`, err);
                            // Create an ERROR stub prediction so it tracks as failed
                            await prisma.prediction.create({
                                data: {
                                    batchId: batch.id,
                                    fightId: fight.id,
                                    winner: 'ERROR',
                                    method: 'ERROR',
                                    confidence: 0,
                                    reasoning: `Prediction failed: ${err.message || 'Unknown error'}`,
                                    upsetRisk: 'high',
                                    valueBet: 'none',
                                    keyFactor: 'Execution Failure',
                                    inputSnapshot: { error: err.message, timestamp: new Date().toISOString() },
                                },
                            });
                        }
                    })
                )
            );

            // 4. Complete Batch
            await prisma.predictionBatch.update({
                where: { id: batch.id },
                data: { status: 'COMPLETED' }
            });

            console.log(`[Batch ${batch.id}] Completed.`);
            return { batchId: batch.id, status: 'COMPLETED', total: predictions.length };

        } catch (err: any) {
            console.error(`[Batch ${batch.id}] Crrrrashed:`, err);
            await prisma.predictionBatch.update({
                where: { id: batch.id },
                data: { status: 'FAILED' }
            });
            throw err;
        }
    }
}
