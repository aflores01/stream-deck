import { Bonjour } from 'bonjour-service';
import type { ServerConfig } from './config.js';
import { MDNS_SERVICE_TYPE, type DiscoveredServer } from '@stream-deck/shared';

let bonjourInstance: Bonjour | null = null;
let advertisedService: ReturnType<Bonjour['publish']> | null = null;

export function startDiscovery(config: ServerConfig): void {
  bonjourInstance = new Bonjour();

  advertisedService = bonjourInstance.publish({
    name: config.instanceName,
    type: 'streamdeck',
    port: config.port,
    txt: {
      id: config.instanceId,
      version: '0.1.0',
      platform: process.platform,
    },
  });

  console.log(`[mDNS] Advertising "${config.instanceName}" on ${MDNS_SERVICE_TYPE}`);
  console.log(`[mDNS] Instance ID: ${config.instanceId}`);
}

export function stopDiscovery(): void {
  if (advertisedService) {
    advertisedService.stop();
    advertisedService = null;
  }
  if (bonjourInstance) {
    bonjourInstance.destroy();
    bonjourInstance = null;
  }
  console.log('[mDNS] Stopped advertising');
}

function pickAddress(service: any): string | null {
  // Prefer IPv4 addresses so browsers on the LAN can reach the server.
  const addresses: string[] = service.addresses || [];
  const ipv4 = addresses.find((a) => /^\d{1,3}(\.\d{1,3}){3}$/.test(a));
  if (ipv4) return ipv4;
  if (addresses.length > 0) return addresses[0];
  if (service.referer?.address) return service.referer.address;
  if (service.host) return service.host;
  return null;
}

/**
 * Browse the LAN for other Stream Deck servers advertised over mDNS.
 * Filters out the instance that is answering the request.
 */
export function discoverServers(selfId: string, timeoutMs = 1500): Promise<DiscoveredServer[]> {
  return new Promise((resolve) => {
    const bonjour = new Bonjour();
    const found = new Map<string, DiscoveredServer>();
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      try {
        browser.stop();
      } catch {
        /* ignore */
      }
      bonjour.destroy();
      resolve(Array.from(found.values()));
    };

    const browser = bonjour.find({ type: 'streamdeck' });

    browser.on('up', (service: any) => {
      const txt = service.txt || {};
      const id = typeof txt.id === 'string' ? txt.id : service.name;

      if (!id || id === selfId) return;

      const address = pickAddress(service);
      if (!address) return;

      if (found.has(id)) return;

      found.set(id, {
        id,
        name: service.name || id,
        host: address,
        port: service.port,
        addresses: service.addresses || [address],
        version: typeof txt.version === 'string' ? txt.version : 'unknown',
        platform: typeof txt.platform === 'string' ? txt.platform : 'unknown',
        txt,
      });
    });

    // Give mDNS a moment to answer, then return what we got.
    setTimeout(finish, timeoutMs);
  });
}
