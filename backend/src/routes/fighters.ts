import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { FighterService, FighterInputSchema } from '../services/fighter.service.js';
import { IngestionController } from '../controllers/ingestion.controller.js';

export async function fighterRoutes(app: FastifyInstance) {
    // Search Fighters
    app.get('/search', {
        schema: {
            querystring: z.object({
                q: z.string().min(1),
            }),
        },
    }, async (req) => {
        const { q } = req.query as { q: string };
        return FighterService.search(q);
    });

    // Get All Fighters
    app.get('/', async () => {
        return FighterService.getAll();
    });

    // Get Single Fighter
    app.get('/:id', {
        schema: {
            params: z.object({
                id: z.string().uuid(),
            }),
        },
    }, async (req, reply) => {
        const { id } = req.params as { id: string };
        const fighter = await FighterService.getById(id);
        if (!fighter) return reply.status(404).send({ message: 'Fighter not found' });
        return fighter;
    });

    // Bulk Import
    app.post('/import', {
        schema: {
            body: z.object({
                fighters: z.array(FighterInputSchema),
            }),
        },
    }, IngestionController.importFighters);
}
