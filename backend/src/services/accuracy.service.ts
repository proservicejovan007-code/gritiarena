// Accuracy Service
import { prisma } from '../lib/db';

export class AccuracyService {
  /**
   * Calculate and store accuracy metrics for an event and model
   */
  static async calculateAccuracyMetrics(eventId: string, modelId: string) {
    // Get all predictions for the event and model
    const predictions = await prisma.prediction.findMany({
      where: {
        batch: {
          eventId,
          modelId
        }
      },
      include: {
        fight: true
      }
    });

    if (predictions.length === 0) {
      return null;
    }

    // Count total fights and correct picks
    let totalFights = 0;
    let correctPicks = 0;

    for (const prediction of predictions) {
      // Only count fights that have results entered
      if (prediction.fight.resultEntered) {
        totalFights++;
        
        // Determine if the prediction was correct
        const isCorrect = prediction.winner === prediction.fight.actualWinner;
        
        if (isCorrect) {
          correctPicks++;
        }
        
        // Update the prediction record with accuracy info
        await prisma.prediction.update({
          where: { id: prediction.id },
          data: { isCorrect }
        });
      }
    }

    // Calculate accuracy percentage
    const accuracy = totalFights > 0 ? correctPicks / totalFights : 0;

    // Store the accuracy metrics
    const accuracyMetric = await prisma.accuracyMetric.upsert({
      where: {
        eventId_modelId: { eventId, modelId }
      },
      update: {
        totalFights,
        correctPicks,
        accuracy
      },
      create: {
        eventId,
        modelId,
        totalFights,
        correctPicks,
        accuracy
      }
    });

    return accuracyMetric;
  }

  /**
   * Calculate and store ROI metrics for an event and model
   */
  static async calculateROIMetrics(eventId: string, modelId: string) {
    // Get all predictions for the event and model
    const predictions = await prisma.prediction.findMany({
      where: {
        batch: {
          eventId,
          modelId
        }
      },
      include: {
        fight: true
      }
    });

    if (predictions.length === 0) {
      return null;
    }

    // Calculate total staked and total profit
    let totalStaked = 0;
    let totalProfit = 0;

    for (const prediction of predictions) {
      // Only process predictions for fights that have results
      if (prediction.fight.resultEntered) {
        const stake = prediction.stake || 1.0; // Default to 1 unit if not specified
        totalStaked += stake;

        // Calculate profit based on result and odds
        if (prediction.fight.actualWinner === prediction.winner) {
          // Winner - calculate profit based on odds
          let odds: number | null = null;
          
          if (prediction.winner === prediction.fight.fighterA.name) {
            odds = prediction.fight.closingOddsA || null;
          } else if (prediction.winner === prediction.fight.fighterB.name) {
            odds = prediction.fight.closingOddsB || null;
          }
          
          if (odds !== null) {
            const profit = stake * odds - stake;
            totalProfit += profit;
            
            // Update the prediction with calculated profit
            await prisma.prediction.update({
              where: { id: prediction.id },
              data: { profit }
            });
          } else {
            // If no odds available, just mark as win with 0 profit
            await prisma.prediction.update({
              where: { id: prediction.id },
              data: { profit: 0 }
            });
            totalProfit += 0;
          }
        } else {
          // Loss - lose the stake amount
          const profit = -stake;
          totalProfit += profit;
          
          // Update the prediction with calculated profit
          await prisma.prediction.update({
            where: { id: prediction.id },
            data: { profit }
          });
        }
      }
    }

    // Calculate ROI
    const roi = totalStaked > 0 ? totalProfit / totalStaked : 0;

    // Store the ROI metrics
    const roiMetric = await prisma.rOIMetric.upsert({
      where: {
        eventId_modelId: { eventId, modelId }
      },
      update: {
        totalStaked,
        totalProfit,
        roi
      },
      create: {
        eventId,
        modelId,
        totalStaked,
        totalProfit,
        roi
      }
    });

    return roiMetric;
  }

  /**
   * Calculate accuracy and ROI for all models in an event
   */
  static async calculateAllMetrics(eventId: string) {
    // Get all distinct models that made predictions for this event
    const batches = await prisma.predictionBatch.findMany({
      where: { eventId },
      select: { modelId: true },
      distinct: ['modelId']
    });

    const results = [];

    for (const batch of batches) {
      // Calculate accuracy metrics
      const accuracyResult = await AccuracyService.calculateAccuracyMetrics(eventId, batch.modelId);
      
      // Calculate ROI metrics
      const roiResult = await AccuracyService.calculateROIMetrics(eventId, batch.modelId);
      
      results.push({
        modelId: batch.modelId,
        accuracy: accuracyResult,
        roi: roiResult
      });
    }

    return results;
  }

  /**
   * Recalculate metrics when fight results are updated
   */
  static async recalculateMetricsForFight(fightId: string) {
    // Get the fight to determine which event it belongs to
    const fight = await prisma.fight.findUnique({
      where: { id: fightId },
      include: {
        event: true,
        predictions: {
          include: {
            batch: true
          }
        }
      }
    });

    if (!fight || !fight.resultEntered) {
      return null;
    }

    // Update all predictions for this fight
    for (const prediction of fight.predictions) {
      const isCorrect = prediction.winner === fight.actualWinner;
      
      await prisma.prediction.update({
        where: { id: prediction.id },
        data: { isCorrect }
      });
    }

    // Recalculate metrics for the event
    return await AccuracyService.calculateAllMetrics(fight.eventId);
  }
}
