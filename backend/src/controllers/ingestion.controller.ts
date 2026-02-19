import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { FighterService, FighterInputSchema } from '../services/fighter.service.js';

export class IngestionController {
    static async importFighters(req: FastifyRequest<{ Body: { fighters: z.infer<typeof FighterInputSchema>[] } }>, reply: FastifyReply) {
        const { fighters } = req.body;

        if (!fighters || fighters.length === 0) {
            return reply.status(400).send({ message: 'No fighters provided' });
        }

        const result = await FighterService.bulkImport(fighters);

        return reply.send({
            message: 'Import completed',
            stats: {
                total: fighters.length,
                success: result.success,
                failed: result.failed,
            },
            errors: result.errors,
        });
    }
}
