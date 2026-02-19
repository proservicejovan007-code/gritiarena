import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { PredictionController } from '../controllers/prediction.controller.js';

export async function arenaRoutes(app: FastifyInstance) {
    // Run Batch
    app.post('/run', {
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

    // Get Batch Details (Drill-down Level 3)
    app.get('/batches/:batchId', {
        schema: {
            params: z.object({
                batchId: z.string().uuid(),
            }),
        },
    }, PredictionController.getBatchDetails);
}
