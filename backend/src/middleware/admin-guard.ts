import { FastifyReply, FastifyRequest } from 'fastify';

export async function adminGuard(req: FastifyRequest, reply: FastifyReply) {
  // In a real implementation, this would validate admin credentials
  // For now, we'll use a simple check - in production, use proper auth
  const isAdmin = req.headers['authorization'] === 'Bearer admin-secret-key';
  
  if (!isAdmin) {
    reply.status(403).send({ error: 'Access denied: Admin only' });
    return;
  }
  
  // Add admin context to request
  (req as any).admin = { id: 'system-admin', role: 'admin' };
}