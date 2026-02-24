// Admin routes
import { FastifyInstance } from 'fastify';
import { adminGuard } from '../middleware/admin-guard';
import { AdminController } from '../controllers/admin.controller';

export async function adminRoutes(app: FastifyInstance) {
  // Apply admin guard to all admin routes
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
