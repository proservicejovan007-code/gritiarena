import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { PredictionController } from '../controllers/prediction.controller.js';
import { adminGuard } from '../middleware/admin-guard.js';

export async function arenaRoutes(app: FastifyInstance) {
    // Run Batch
    app.post('/run', {
        preHandler: adminGuard,
        schema: {
            body: z.object({
                eventId: z.string().uuid(),
                modelId: z.string().uuid(),
                promptId: z.string().uuid(),
            }),
        },
    }, PredictionController.runBatch);

    // Get History (Hierarchy)
    app.get('/history', PredictionController.getHistory);

    // Get Events
    app.get('/events', PredictionController.getEvents);

    // Get Batch Details (Drill-down Level 3)
    app.get('/batches/:batchId', {
        schema: {
            params: z.object({
                batchId: z.string().uuid(),
            }),
        },
    }, PredictionController.getBatchDetails);
    
    // Get Fights by Event
    app.get('/fights/:eventId', {
        schema: {
            params: z.object({
                eventId: z.string().uuid(),
            }),
        },
    }, PredictionController.getFightsByEvent);
    
    // Get Predictions by Event
    app.get('/predictions/:eventId', {
        schema: {
            params: z.object({
                eventId: z.string().uuid(),
            }),
        },
    }, PredictionController.getPredictionsByEvent);
}
