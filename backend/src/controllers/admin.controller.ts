// Admin Controller
import { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/db';
import crypto from 'crypto';
import { AccuracyService } from '../services/accuracy.service';

export class AdminController {
  static async getDashboard(req: FastifyRequest, reply: FastifyReply) {
    // Get overall system health metrics
    const events = await prisma.event.count();
    const lockedEvents = await prisma.event.count({
      where: { status: 'LOCKED' }
    });
    const completedEvents = await prisma.event.count({
      where: { status: 'COMPLETED' }
    });
    
    const batches = await prisma.predictionBatch.count();
    const predictions = await prisma.prediction.count();
    
    return {
      events,
      lockedEvents,
      completedEvents,
      batches,
      predictions,
      timestamp: new Date().toISOString()
    };
  }

  static async getEventSnapshot(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id: eventId } = req.params;
    
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        batches: {
          include: {
            model: true,
            prompt: true
          }
        },
        fights: {
          include: {
            fighterA: true,
            fighterB: true
          }
        }
      }
    });
    
    if (!event) {
      reply.status(404).send({ error: 'Event not found' });
      return;
    }
    
    // Generate snapshot hash from event data
    const eventDataString = JSON.stringify({
      id: event.id,
      name: event.name,
      date: event.date,
      status: event.status,
      fights: event.fights.map(f => ({
        id: f.id,
        fighterA: f.fighterA.name,
        fighterB: f.fighterB.name,
        moneylineA: f.moneylineA,
        moneylineB: f.moneylineB
      }))
    });
    
    const snapshotHash = crypto.createHash('sha256').update(eventDataString).digest('hex');
    
    // Log the access
    await prisma.auditLog.create({
      data: {
        eventId,
        action: 'EVENT_SNAPSHOT_INSPECTED',
        performedBy: (req as any).admin.id,
        metadata: { snapshotHash }
      }
    });
    
    return {
      id: event.id,
      name: event.name,
      date: event.date,
      status: event.status,
      snapshotHash: event.snapshotHash || snapshotHash,
      schemaVersion: '1.0.0',
      injectionTimestamp: event.createdAt,
      promptVersions: Array.from(new Set(event.batches.map(b => b.prompt.version))),
      modelConfigs: event.batches.map(b => b.prompt.config),
      fights: event.fights,
      batches: event.batches.map(b => ({
        id: b.id,
        model: b.model.name,
        promptVersion: b.prompt.version,
        config: b.prompt.config,
        timestamp: b.timestamp
      }))
    };
  }

  static async getModelOutputs(req: FastifyRequest<{ Params: { id: string; modelId: string } }>, reply: FastifyReply) {
    const { id: eventId, modelId } = req.params;
    
    const batch = await prisma.predictionBatch.findFirst({
      where: { eventId, modelId },
      include: {
        model: true,
        prompt: true,
        predictions: {
          include: {
            fight: {
              include: {
                fighterA: true,
                fighterB: true
              }
            }
          }
        }
      }
    });
    
    if (!batch) {
      reply.status(404).send({ error: 'Batch not found' });
      return;
    }
    
    // Log the access
    await prisma.auditLog.create({
      data: {
        eventId,
        action: 'MODEL_OUTPUTS_INSPECTED',
        performedBy: (req as any).admin.id,
        metadata: { modelId, batchId: batch.id }
      }
    });
    
    return {
      batchId: batch.id,
      model: batch.model.name,
      prompt: batch.prompt.template,
      promptVersion: batch.prompt.version,
      modelConfig: batch.prompt.config,
      timestamp: batch.timestamp,
      status: batch.status,
      predictions: batch.predictions.map(p => ({
        id: p.id,
        fight: `${p.fight.fighterA.name} vs ${p.fight.fighterB.name}`,
        rawPrediction: {
          winner: p.winner,
          method: p.method,
          confidence: p.confidence,
          reasoning: p.reasoning
        },
        structuredOutput: {
          winner: p.winner,
          method: p.method,
          confidence: p.confidence,
          isCorrect: p.isCorrect,
          stake: p.stake,
          profit: p.profit
        },
        createdAt: p.createdAt
      }))
    };
  }

  static async getEventMetrics(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id: eventId } = req.params;
    
    // Get accuracy metrics
    const accuracyMetrics = await prisma.accuracyMetric.findMany({
      where: { eventId },
      include: { model: true }
    });
    
    // Get ROI metrics
    const roiMetrics = await prisma.rOIMetric.findMany({
      where: { eventId },
      include: { model: true }
    });
    
    // Get overall event metrics
    const event = await prisma.event.findUnique({
      where: { id: eventId }
    });
    
    // Log the access
    await prisma.auditLog.create({
      data: {
        eventId,
        action: 'METRICS_VIEWED',
        performedBy: (req as any).admin.id,
        metadata: { accuracyMetrics: accuracyMetrics.length, roiMetrics: roiMetrics.length }
      }
    });
    
    return {
      eventId,
      eventStatus: event?.status,
      accuracyMetrics: accuracyMetrics.map(m => ({
        model: m.model.name,
        totalFights: m.totalFights,
        correctPicks: m.correctPicks,
        accuracy: m.accuracy
      })),
      roiMetrics: roiMetrics.map(m => ({
        model: m.model.name,
        totalStaked: m.totalStaked,
        totalProfit: m.totalProfit,
        roi: m.roi
      }))
    };
  }

  static async lockEvent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id: eventId } = req.params;
    
    // First get the event data to generate snapshot hash
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        fights: {
          include: {
            fighterA: true,
            fighterB: true
          }
        }
      }
    });
    
    if (!event) {
      reply.status(404).send({ error: 'Event not found' });
      return;
    }
    
    // Check if event is already finalized
    if (event.isFinalized) {
      reply.status(403).send({ error: 'Cannot lock a finalized event.' });
      return;
    }
    
    // Generate snapshot hash from event data
    const eventDataString = JSON.stringify({
      id: event.id,
      name: event.name,
      date: event.date,
      status: event.status,
      fights: event.fights.map(f => ({
        id: f.id,
        fighterA: f.fighterA.name,
        fighterB: f.fighterB.name,
        moneylineA: f.moneylineA,
        moneylineB: f.moneylineB
      }))
    });
    
    const snapshotHash = crypto.createHash('sha256').update(eventDataString).digest('hex');
    
    // Update event status to LOCKED and store the snapshot hash
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: { 
        status: 'LOCKED',
        snapshotHash: snapshotHash
      }
    });
    
    // Log the action
    await prisma.auditLog.create({
      data: {
        eventId,
        action: 'EVENT_LOCKED',
        performedBy: (req as any).admin.id,
        metadata: { previousStatus: event.status, snapshotHash }
      }
    });
    
    return { message: 'Event locked successfully', event: updatedEvent };
  }

  static async finalizeEvent(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id: eventId } = req.params;
    
    // Check if event is already finalized
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });
    
    if (event?.isFinalized) {
      reply.status(403).send({ error: 'Event is already finalized.' });
      return;
    }
    
    // Update event status to COMPLETED and mark as finalized
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: { 
        status: 'COMPLETED',
        isFinalized: true,
        finalizedTimestamp: new Date()
      }
    });
    
    // Calculate final metrics
    await AccuracyService.calculateAllMetrics(eventId);
    
    // Log the action
    await prisma.auditLog.create({
      data: {
        eventId,
        action: 'EVENT_FINALIZED',
        performedBy: (req as any).admin.id,
        metadata: { finalizedTimestamp: updatedEvent.finalizedTimestamp }
      }
    });
    
    return { message: 'Event finalized successfully', event: updatedEvent };
  }

  static async enterResults(req: FastifyRequest<{ 
    Params: { id: string }; 
    Body: { fights: { fightId: string; actualWinner: string; actualMethod: string; closingOddsA?: number; closingOddsB?: number }[] } 
  }>, reply: FastifyReply) {
    const { id: eventId } = req.params;
    const { fights } = req.body;
    
    // Check if event is finalized
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });
    
    if (event?.isFinalized) {
      reply.status(403).send({ error: 'Cannot enter results for a finalized event.' });
      return;
    }
    
    // Update fight results
    for (const fightResult of fights) {
      await prisma.fight.update({
        where: { id: fightResult.fightId },
        data: {
          actualWinner: fightResult.actualWinner,
          actualMethod: fightResult.actualMethod,
          closingOddsA: fightResult.closingOddsA,
          closingOddsB: fightResult.closingOddsB,
          resultEntered: true
        }
      });
    }
    
    // Calculate metrics based on new results
    await AccuracyService.recalculateMetricsForFight(fights[0]?.fightId);
    
    // Log the action
    await prisma.auditLog.create({
      data: {
        eventId,
        action: 'RESULTS_ENTERED',
        performedBy: (req as any).admin.id,
        metadata: { fightUpdates: fights.length }
      }
    });
    
    return { message: 'Results entered successfully', updatedFights: fights.length };
  }

  static async getAuditLogs(req: FastifyRequest<{ Querystring: { limit?: string; offset?: string } }>, reply: FastifyReply) {
    const limit = parseInt(req.query.limit || '50');
    const offset = parseInt(req.query.offset || '0');
    
    const logs = await prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset
    });
    
    const totalCount = await prisma.auditLog.count();
    
    return {
      logs,
      totalCount,
      limit,
      offset
    };
  }
}
