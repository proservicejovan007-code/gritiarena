// Admin routes
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { adminGuard } from '../middleware/admin-guard.js';
import { AdminController } from '../controllers/admin.controller.js';
import { prisma } from '../lib/db.js';
import { AccuracyService } from '../services/accuracy.service.js';

export async function adminRoutes(app: FastifyInstance) {
  // ── PUBLIC (no auth) — read-only data the frontend needs ─────────────────

  // List all active AI models — used by Predictions page model selector
  app.get('/models', async (_req, reply) => {
    const models = await prisma.aIModel.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    return models;
  });

  // List prompts — optionally filtered by modelId
  app.get('/prompts', {
    schema: {
      querystring: z.object({ modelId: z.string().uuid().optional() }),
    },
  }, async (req, reply) => {
    const { modelId } = req.query as { modelId?: string };
    const prompts = await prisma.prompt.findMany({
      where: modelId ? { modelId } : undefined,
      orderBy: { createdAt: 'desc' },
      select: { id: true, modelId: true, version: true, createdAt: true },
    });
    return prompts;
  });

  // ── PER-FIGHT RESULT ENTRY — simple PATCH, no auth for now ──────────────

  app.patch('/fights/:id/result', {
    schema: {
      params: z.object({ id: z.string().uuid() }),
      body: z.object({
        actualWinner: z.string().min(1),
        actualMethod: z.string().optional().default(''),
        closingOddsA: z.number().optional(),
        closingOddsB: z.number().optional(),
      }),
    },
  }, async (req, reply) => {
    const { id: fightId } = req.params as { id: string };
    const { actualWinner, actualMethod, closingOddsA, closingOddsB } = req.body as {
      actualWinner: string;
      actualMethod?: string;
      closingOddsA?: number;
      closingOddsB?: number;
    };

    // Write result
    await prisma.fight.update({
      where: { id: fightId },
      data: {
        actualWinner,
        actualMethod: actualMethod ?? '',
        closingOddsA,
        closingOddsB,
        resultEntered: true,
      },
    });

    // Trigger accuracy + ROI recalculation for all related predictions
    await AccuracyService.recalculateMetricsForFight(fightId);

    return { ok: true, fightId, actualWinner };
  });

  // ── GUARDED ROUTES (require Authorization: Bearer admin-secret-key) ──────

  app.addHook('preHandler', adminGuard);

  // Dashboard overview
  app.get('/dashboard', AdminController.getDashboard);

  // Event snapshot inspector
  app.get('/events/:id/snapshot', AdminController.getEventSnapshot);
  app.get('/events/:id/models/:modelId/outputs', AdminController.getModelOutputs);

  // Metrics console
  app.get('/events/:id/metrics', AdminController.getEventMetrics);

  // Event control panel
  app.post('/events/:id/lock', AdminController.lockEvent);
  app.post('/events/:id/finalize', AdminController.finalizeEvent);
  app.post('/events/:id/results', AdminController.enterResults);

  // Audit logs
  app.get('/audit-logs', AdminController.getAuditLogs);
}
