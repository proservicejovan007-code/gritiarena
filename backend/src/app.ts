import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';
import { env } from './config/env.js';
import { fighterRoutes } from './routes/fighters.js';
import { arenaRoutes } from './routes/arena.js';

// Initialize Fastify
const app = Fastify({
    logger: env.NODE_ENV === 'development',
}).withTypeProvider<ZodTypeProvider>();

// Setup Zod validation
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Register Plugins
await app.register(cors, {
    origin: '*', // Adjust for prod
});

await app.register(swagger, {
    openapi: {
        info: {
            title: 'War Engie API',
            description: 'Backend API for AI Arena Dashboard',
            version: '1.0.0',
        },
    },
});

await app.register(swaggerUi, {
    routePrefix: '/docs',
});

// Register Routes
await app.register(fighterRoutes, { prefix: '/api/fighters' });
await app.register(arenaRoutes, { prefix: '/api/arena' });

// Health Check
app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
});

// Start Server
const start = async () => {
    try {
        await app.listen({ port: env.PORT, host: '0.0.0.0' });
        console.log(`🚀 Server running at http://localhost:${env.PORT}`);
        console.log(`📚 Docs available at http://localhost:${env.PORT}/docs`);
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};

start();
