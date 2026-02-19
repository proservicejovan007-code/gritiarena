import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { PredictionService } from '../services/prediction.service.js';
import { prisma } from '../lib/db.js';

export class PredictionController {
    static async runBatch(req: FastifyRequest<{ Body: { eventId: string; modelId: string; promptId: string } }>, reply: FastifyReply) {
        const { eventId, modelId, promptId } = req.body;

        // Fire and forget? Or await?
        // For v1 "In-Process", we await it so the admin sees the spinner until it's done.
        // If it takes > 30s, we might timeout.
        // Better: Start it, return "PROCESSING", let client poll.

        // Actually, `PredictionService.runBatch` is async. If we await it, we block the request.
        // We should start it and return immediately.

        // Check if already running?
        const existing = await prisma.predictionBatch.findFirst({
            where: { eventId, modelId, status: 'PROCESSING' }
        });

        if (existing) {
            return reply.status(409).send({ message: 'Batch already running for this event/model' });
        }

        // Start background process (no await)
        PredictionService.runBatch(eventId, modelId, promptId).catch(err => {
            console.error('Background batch failed:', err);
        });

        return reply.send({ message: 'Batch started', status: 'PROCESSING' });
    }

    static async getHistory(req: FastifyRequest, reply: FastifyReply) {
        // Hierarchical fetch: Models -> Events -> Counts
        const models = await prisma.aIModel.findMany({
            include: {
                batches: {
                    include: {
                        event: true,
                        _count: { select: { predictions: true } }
                    },
                    orderBy: { timestamp: 'desc' }
                }
            }
        });
        return models;
    }

    static async getBatchDetails(req: FastifyRequest<{ Params: { batchId: string } }>, reply: FastifyReply) {
        const { batchId } = req.params;
        const batch = await prisma.predictionBatch.findUnique({
            where: { id: batchId },
            include: {
                predictions: {
                    include: { fight: { include: { fighterA: true, fighterB: true } } }
                }
            }
        });
        return batch;
    }
}
