import { prisma } from '../lib/db.js';
import { z } from 'zod';

// Validation Schema for Fighter Input
export const FighterInputSchema = z.object({
    name: z.string().min(1),
    division: z.string().min(1),
    record: z.string().default('0-0-0'),
    stance: z.string().optional(),
    stats: z.record(z.any()), // JSONB
});

export type FighterInput = z.infer<typeof FighterInputSchema>;

export class FighterService {
    /**
     * Upsert a fighter by name.
     * If exists, update stats. If not, create.
     */
    static async upsertFighter(data: FighterInput) {
        return prisma.fighter.upsert({
            where: { name: data.name },
            update: {
                division: data.division,
                record: data.record,
                stance: data.stance,
                stats: data.stats,
            },
            create: {
                name: data.name,
                division: data.division,
                record: data.record,
                stance: data.stance,
                stats: data.stats,
            },
        });
    }

    /**
     * Bulk import fighters.
     * Runs sequentially to avoid database deadlocks on upserts.
     */
    static async bulkImport(fighters: FighterInput[]) {
        const results = {
            success: 0,
            failed: 0,
            errors: [] as string[],
        };

        for (const fighter of fighters) {
            try {
                await this.upsertFighter(fighter);
                results.success++;
            } catch (err: any) {
                results.failed++;
                results.errors.push(`Failed to import ${fighter.name}: ${err.message}`);
            }
        }

        return results;
    }

    static async getAll() {
        return prisma.fighter.findMany({
            orderBy: { name: 'asc' },
        });
    }

    static async getById(id: string) {
        return prisma.fighter.findUnique({
            where: { id },
        });
    }

    static async search(query: string) {
        return prisma.fighter.findMany({
            where: {
                name: { contains: query, mode: 'insensitive' },
            },
            take: 20,
        });
    }
}
