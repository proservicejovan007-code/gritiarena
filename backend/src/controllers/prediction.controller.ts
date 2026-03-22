import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { PredictionService } from '../services/prediction.service.js';
import { prisma } from '../lib/db.js';

export class PredictionController {
    static async runBatch(req: FastifyRequest<{ Body: { eventId: string; modelId: string; promptId: string } }>, reply: FastifyReply) {
        const { eventId, modelId, promptId } = req.body;

        // Check if event is locked
        const event = await prisma.event.findUnique({
            where: { id: eventId },
        });
        
        if (event && event.status === 'LOCKED') {
            return reply.status(403).send({ message: 'Event is locked. Cannot generate new predictions.' });
        }

        // Check if an official batch already exists for this event
        // NOTE: This check will be fully operational after running the database migration
        // The isOfficial field needs to be added to the database schema first
        // For now, we'll allow one run per event-model combination as a temporary measure
                
        // In the future: check for existing official batch
        // const existingOfficialBatch = await prisma.predictionBatch.findFirst({
        //     where: { eventId, isOfficial: true }
        // });        
        // 
        // if (existingOfficialBatch) {
        //     return reply.status(409).send({ message: 'Official run already generated for this event' });
        // }
                
        // Temporary check: prevent multiple runs for same event-model
        const existingBatch = await prisma.predictionBatch.findFirst({
            where: { eventId, modelId }
        });
                
        if (existingBatch) {
            return reply.status(409).send({ message: 'Run already generated for this event-model combination' });
        }

        // Check if a batch is already running for this event/model
        const existingProcessingBatch = await prisma.predictionBatch.findFirst({
            where: { eventId, modelId, status: 'PROCESSING' }
        });

        if (existingProcessingBatch) {
            return reply.status(409).send({ message: 'Batch already running for this event/model' });
        }

        // Start background process to create official batch (no await)
        // Marking this as an official run
        PredictionService.runBatch(eventId, modelId, promptId, true).catch(err => {
            console.error('Background batch failed:', err);
        });

        return reply.send({ message: 'Official batch started', status: 'PROCESSING' });
    }

    static async getHistory(req: FastifyRequest, reply: FastifyReply) {
        // Event-centric shape: events[] each with predictions grouped by model.
        // This is what History.tsx renders directly.
        const events = await prisma.event.findMany({
            orderBy: { date: 'desc' },
            include: {
                batches: {
                    include: {
                        model: true,
                        predictions: {
                            include: {
                                fight: {
                                    include: { fighterA: true, fighterB: true },
                                },
                            },
                        },
                    },
                    orderBy: { timestamp: 'desc' },
                },
            },
        });

        // Map into the PredictionEvent shape the frontend consumes
        const history = events.map(event => ({
            id: event.id,
            name: event.name,
            date: event.date.toISOString().split('T')[0],
            status: event.status,
            runId: event.batches[0]?.id ?? null,
            predictions: event.batches.map(batch => ({
                modelId: batch.model.id,
                modelName: batch.model.name,
                batchId: batch.id,
                fights: batch.predictions.map(p => ({
                    fightId: p.fightId,
                    fighterA: p.fight.fighterA.name,
                    fighterB: p.fight.fighterB.name,
                    winner: p.winner,
                    method: p.method,
                    confidence: p.confidence,
                    reasoning: p.reasoning,
                    upsetRisk: p.upsetRisk,
                    valueBet: p.valueBet,
                    keyFactor: p.keyFactor,
                    isCorrect: p.isCorrect,
                })),
            })),
        }));

        return history;
    }

    static async getEvents(req: FastifyRequest, reply: FastifyReply) {
        const events = await prisma.event.findMany({
            select: {
                id: true,
                name: true,
                date: true,
                status: true,
            },
            orderBy: { date: 'desc' }
        });
        return events;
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
    
    static async getFightsByEvent(req: FastifyRequest<{ Params: { eventId: string } }>, reply: FastifyReply) {
        const { eventId } = req.params;

        const fights = await prisma.fight.findMany({
            where: { eventId },
            orderBy: { id: 'asc' },
            include: {
                fighterA: { select: { id: true, name: true } },
                fighterB: { select: { id: true, name: true } },
            },
        });

        return fights;
    }
    
    static async getPredictionsByEvent(req: FastifyRequest<{ Params: { eventId: string } }>, reply: FastifyReply) {
        const { eventId } = req.params;

        // Get prediction batches for this event
        // NOTE: This will be fully operational after running the database migration
        // The isOfficial field needs to be added to the database schema first
        
        // In the future: get only official prediction batches
        // const officialBatches = await prisma.predictionBatch.findMany({
        //     where: { 
        //         eventId, 
        //         isOfficial: true // Only get official predictions
        //     },
        //     include: {
        //         predictions: {
        //             include: {
        //                 fight: true
        //             }
        //         },
        //         model: true
        //     }
        // });
        // 
        // // Flatten predictions from all official batches
        // const allPredictions = officialBatches.flatMap(batch => 
        //     batch.predictions.map(prediction => ({
        //         ...prediction,
        //         modelName: batch.model.name,
        //         modelId: batch.model.id
        //     }))
        // );
        // 
        // return allPredictions;
        
        // For now, return all predictions for the event (will be updated after migration)
        const batches = await prisma.predictionBatch.findMany({
            where: { 
                eventId
            },
            include: {
                predictions: {
                    include: {
                        fight: true
                    }
                },
                model: true
            }
        });

        // Flatten predictions from all batches
        const allPredictions = batches.flatMap(batch => 
            batch.predictions.map(prediction => ({
                ...prediction,
                modelName: batch.model.name,
                modelId: batch.model.id
            }))
        );

        return allPredictions;
    }
}
