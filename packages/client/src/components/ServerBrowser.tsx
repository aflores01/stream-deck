import React, { useCallback, useEffect, useState } from 'react';
import type { DiscoveredServer } from '@stream-deck/shared';
import { ControlIcon } from './ControlIcon';

interface SelfServer {
  id: string;
  name: string;
  port: number;
  version: string;
  platform: string;
}

interface ServerBrowserProps {
  onConnect: (serverUrl: string) => void;
  onCancel?: () => void;
  canCancel?: boolean;
}

function wsProtocol(): string {
  return window.location.protocol === 'https:' ? 'wss' : 'ws';
}

function buildUrl(host: string, port: number): string {
  return `${wsProtocol()}://${host}:${port}/ws`;
}

export function ServerBrowser({ onConnect, onCancel, canCancel }: ServerBrowserProps) {
  const [manualUrl, setManualUrl] = useState(`${window.location.hostname}:3849`);
  const [scanning, setScanning] = useState(false);
  const [selfServer, setSelfServer] = useState<SelfServer | null>(null);
  const [servers, setServers] = useState<DiscoveredServer[]>([]);
  const [error, setError] = useState<string | null>(null);

  const scan = useCallback(async () => {
    setScanning(true);
    setError(null);
    try {
      const res = await fetch('/api/servers', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSelfServer(data.self ?? null);
      setServers(Array.isArray(data.servers) ? data.servers : []);
    } catch {
      setError('No se pudo consultar la red local.');
      setServers([]);
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    scan();
  }, [scan]);

  const handleManualConnect = () => {
    const raw = manualUrl.trim();
    if (!raw) return;

    if (raw.startsWith('ws://') || raw.startsWith('wss://')) {
      onConnect(raw);
      return;
    }

    // Accept "host", "host:port" and also "http://host:port"
    const cleaned = raw.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    const [host, portStr] = cleaned.split(':');
    const port = portStr ? parseInt(portStr, 10) : 3849;
    onConnect(buildUrl(host, Number.isFinite(port) ? port : 3849));
  };

  const previewActions = [
    'multimedia.play',
    'multimedia.next',
    'multimedia.volume.up',
    'obs.scene.switch',
    'keyboard.shortcut',
    'app.launch',
    'obs.streaming.toggle',
    'obs.mute.toggle',
    'shell.command',
  ];

  const hasServers = Boolean(selfServer) || servers.length > 0;

  return (
    <div className="deck-stage safe-top safe-bottom">
      <div className="flex w-full max-w-md flex-col items-center gap-6 overflow-y-auto py-6">
        {canCancel && onCancel && (
          <button
            onClick={onCancel}
            className="self-start text-xs text-deck-muted underline underline-offset-4 hover:text-deck-text"
          >
            ← Volver al deck
          </button>
        )}

        {/* Decorative mini deck */}
        <div className="deck-device !w-full !max-w-[340px] !p-4">
          <div className="deck-topbar">
            <div className="deck-brand">
              <span className="deck-led disconnected" />
              <div className="deck-brand-text">
                <span className="deck-brand-kicker">Stream Deck</span>
                <span className="deck-brand-name">Elige un servidor</span>
              </div>
            </div>
          </div>

          <div
            className="deck-keys !gap-2"
            style={{
              gridTemplateColumns: 'repeat(3, 1fr)',
              gridTemplateRows: 'repeat(3, 1fr)',
              height: 170,
            }}
          >
            {previewActions.map((action, i) => (
              <div
                key={i}
                className="deck-key"
                style={
                  {
                    '--key-color': i % 4 === 0 ? '#4f46e5' : '#2f2f38',
                    '--key-text': '#f4f4f5',
                  } as React.CSSProperties
                }
              >
                <span className="deck-key-icon">
                  <ControlIcon actionId={action} />
                </span>
              </div>
            ))}
          </div>

          <div className="deck-chin">
            <span className="deck-wordmark">Web</span>
            <div className="deck-dots">
              <span className="deck-dot active" />
              <span className="deck-dot" />
            </div>
            <span className="deck-wordmark">MK.I</span>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-xl font-semibold tracking-tight text-deck-text">
            Conecta tu Stream Deck
          </h1>
          <p className="mt-1 text-sm text-deck-muted">
            Elige un servidor de tu red o introduce su dirección
          </p>
        </div>

        {/* Discovered servers */}
        <div className="w-full">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-deck-muted">
              Servidores en la red
            </h2>
            <button
              onClick={scan}
              disabled={scanning}
              className="deck-nav-btn !h-8 !w-auto px-3 text-xs"
            >
              {scanning ? 'Buscando…' : 'Buscar'}
            </button>
          </div>

          {error && (
            <div className="mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {error}
            </div>
          )}

          {!hasServers && !scanning ? (
            <div className="rounded-xl border border-deck-border bg-deck-surface/60 px-4 py-5 text-center text-sm text-deck-muted">
              No se encontraron otros servidores.
              <br />
              Puedes conectar a este equipo abajo.
            </div>
          ) : (
            <div className="space-y-2">
              {selfServer && (
                <button
                  onClick={() => onConnect(buildUrl(window.location.hostname, selfServer.port))}
                  className="flex w-full items-center gap-3 rounded-xl border border-deck-primary/50 bg-deck-primary/10 px-4 py-3 text-left transition-colors active:bg-deck-primary/20"
                >
                  <span className="deck-led connected" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-deck-text">
                      {selfServer.name}
                    </span>
                    <span className="block text-xs text-deck-muted">
                      Este equipo · {window.location.hostname}:{selfServer.port}
                    </span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-deck-primary">
                    Conectar
                  </span>
                </button>
              )}

              {servers.map((server) => (
                <button
                  key={server.id}
                  onClick={() => onConnect(buildUrl(server.addresses[0] || server.host, server.port))}
                  className="flex w-full items-center gap-3 rounded-xl border border-deck-border bg-deck-surface px-4 py-3 text-left transition-colors active:border-deck-primary/60"
                >
                  <span className="deck-led connected" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-deck-text">
                      {server.name}
                    </span>
                    <span className="block text-xs text-deck-muted">
                      {server.addresses[0] || server.host}:{server.port}
                    </span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-deck-muted">
                    {server.platform}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Manual connection */}
        <div className="w-full">
          <h2 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-deck-muted">
            Conexión manual
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="IP o nombre de host"
              className="min-w-0 flex-1 rounded-xl border border-deck-border bg-deck-surface px-3 py-2.5 text-sm text-deck-text placeholder:text-deck-muted focus:border-deck-primary focus:outline-none"
              onKeyDown={(e) => e.key === 'Enter' && handleManualConnect()}
            />
            <button
              onClick={handleManualConnect}
              disabled={!manualUrl.trim()}
              className="rounded-xl bg-deck-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-transform active:scale-95 disabled:opacity-40"
            >
              Conectar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
