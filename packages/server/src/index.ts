import Fastify from 'fastify';
import fastifyWebSocket from '@fastify/websocket';
import fastifyCors from '@fastify/cors';
import { loadConfig, getPlatformInfo } from './config.js';
import { startDiscovery, stopDiscovery, discoverServers } from './discovery.js';
import { connectionManager } from './websocket.js';
import { initHandler } from './handler.js';
import { initProfileManager } from './profiles.js';
import { obsConnector } from './connectors/obs.js';
import { checkDependencies, printDependencyReport } from './dependencies.js';
import type { WebSocket } from 'ws';

async function main() {
  const config = loadConfig();
  const platform = getPlatformInfo();

  console.log('===================================');
  console.log('  Stream Deck Server v0.1.0');
  console.log('===================================');
  console.log(`  Platform: ${platform.platform}-${platform.arch}`);
  console.log(`  Node: ${platform.nodeVersion}`);
  console.log(`  Instance: ${config.instanceName}`);
  console.log(`  ID: ${config.instanceId}`);
  console.log(`  Listening on: ${config.host}:${config.port}`);
  console.log('===================================');

  // Check system dependencies
  const dependencies = checkDependencies();
  printDependencyReport(dependencies);

  // Initialize Fastify
  const fastify = Fastify({
    logger: {
      level: 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss',
          ignore: 'pid,hostname',
        },
      },
    },
  });

  // Register plugins
  await fastify.register(fastifyCors, {
    origin: true,
  });

  await fastify.register(fastifyWebSocket);

  // Initialize profile manager
  initProfileManager(config.dataDir);

  // Initialize message handler
  initHandler(config);

  // Health check endpoint
  fastify.get('/', async () => {
    return {
      name: config.instanceName,
      id: config.instanceId,
      version: '0.1.0',
      status: 'running',
      platform: `${platform.platform}-${platform.arch}`,
    };
  });

  // Server info endpoint
  fastify.get('/api/info', async () => {
    return {
      id: config.instanceId,
      name: config.instanceName,
      version: '0.1.0',
      platform: `${platform.platform}-${platform.arch}`,
      uptime: process.uptime(),
      connections: connectionManager.getConnectionCount(),
      obsConnected: obsConnector.isConnected(),
    };
  });

  // Discover other Stream Deck servers on the local network (mDNS)
  fastify.get('/api/servers', async () => {
    const servers = await discoverServers(config.instanceId);
    return {
      self: {
        id: config.instanceId,
        name: config.instanceName,
        port: config.port,
        version: '0.1.0',
        platform: `${platform.platform}-${platform.arch}`,
      },
      servers,
    };
  });

  // OBS connection endpoint
  fastify.post('/api/obs/connect', async (request, reply) => {
    const { host, port, password } = request.body as any;
    
    try {
      await obsConnector.connect({
        host: host || 'localhost',
        port: port || 4455,
        password,
      });
      return { success: true, message: 'OBS connected' };
    } catch (err) {
      reply.code(500);
      return { success: false, error: String(err) };
    }
  });

  // OBS disconnect endpoint
  fastify.post('/api/obs/disconnect', async () => {
    await obsConnector.disconnect();
    return { success: true, message: 'OBS disconnected' };
  });

  // OBS status endpoint
  fastify.get('/api/obs/status', async () => {
    return {
      connected: obsConnector.isConnected(),
    };
  });

  // OBS scenes endpoint
  fastify.get('/api/obs/scenes', async () => {
    const scenes = await obsConnector.getScenes();
    return { scenes };
  });

  // OBS inputs endpoint
  fastify.get('/api/obs/inputs', async () => {
    const inputs = await obsConnector.getInputs();
    return { inputs };
  });

  // WebSocket endpoint
  fastify.get('/ws', { websocket: true }, (socket: WebSocket, req) => {
    connectionManager.addConnection(socket);
  });

  // Start mDNS discovery
  startDiscovery(config);

  // Start server
  try {
    await fastify.listen({ port: config.port, host: config.host });
    console.log(`\n[Server] Running on http://${config.host}:${config.port}`);
    console.log(`[Server] WebSocket endpoint: ws://${config.host}:${config.port}/ws`);
    console.log(`[Server] Ready to accept connections!\n`);
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }

  // Graceful shutdown
  const shutdown = async () => {
    console.log('\n[Server] Shutting down...');
    stopDiscovery();
    await fastify.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
