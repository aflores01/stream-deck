import { hostname, platform, arch } from 'node:os';
import { v4 as uuidv4 } from 'uuid';

export interface ServerConfig {
  port: number;
  host: string;
  instanceId: string;
  instanceName: string;
  dataDir: string;
}

export function loadConfig(): ServerConfig {
  const port = parseInt(process.env.PORT || '3849', 10);
  const host = process.env.HOST || '0.0.0.0';
  const instanceName = process.env.INSTANCE_NAME || `stream-deck-${hostname()}`;
  const dataDir = process.env.DATA_DIR || './data';

  // Instance ID is persistent - in a real app we'd read from disk
  // For now generate a new one each startup
  const instanceId = process.env.INSTANCE_ID || uuidv4();

  return {
    port,
    host,
    instanceId,
    instanceName,
    dataDir,
  };
}

export function getPlatformInfo() {
  return {
    platform: platform(),
    arch: arch(),
    nodeVersion: process.version,
  };
}
