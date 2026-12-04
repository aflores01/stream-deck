import React, { useCallback, useEffect, useState } from 'react';

interface ObsManagerProps {
  onClose: () => void;
}

export function ObsManager({ onClose }: ObsManagerProps) {
  const [connected, setConnected] = useState(false);
  const [host, setHost] = useState('localhost');
  const [port, setPort] = useState('4455');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scenes, setScenes] = useState<string[]>([]);
  const [inputs, setInputs] = useState<string[]>([]);

  const loadDetails = useCallback(async () => {
    try {
      const [scenesRes, inputsRes] = await Promise.all([
        fetch('/api/obs/scenes'),
        fetch('/api/obs/inputs'),
      ]);
      const scenesData = scenesRes.ok ? await scenesRes.json() : { scenes: [] };
      const inputsData = inputsRes.ok ? await inputsRes.json() : { inputs: [] };
      setScenes(Array.isArray(scenesData.scenes) ? scenesData.scenes : []);
      setInputs(Array.isArray(inputsData.inputs) ? inputsData.inputs : []);
    } catch {
      setScenes([]);
      setInputs([]);
    }
  }, []);

  const refreshStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/obs/status', { cache: 'no-store' });
      const data = await res.json();
      const isConnected = Boolean(data.connected);
      setConnected(isConnected);
      if (isConnected) await loadDetails();
    } catch {
      setConnected(false);
    }
  }, [loadDetails]);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const handleConnect = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/obs/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host: host.trim() || 'localhost',
          port: parseInt(port, 10) || 4455,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo conectar');
      }
      setConnected(true);
      await loadDetails();
    } catch (err) {
      setError((err as Error).message);
      setConnected(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      await fetch('/api/obs/disconnect', { method: 'POST' });
      setConnected(false);
      setScenes([]);
      setInputs([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-deck-border bg-deck-surface">
        <div className="flex items-center justify-between border-b border-deck-border p-4">
          <div className="flex items-center gap-2">
            <span className={`deck-led ${connected ? 'connected' : 'disconnected'}`} />
            <h2 className="text-lg font-semibold">OBS Studio</h2>
          </div>
          <button onClick={onClose} className="text-deck-muted hover:text-deck-text" aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <p className="text-xs text-deck-muted">
            Activa el servidor WebSocket en OBS: <strong>Herramientas → WebSocket Server Settings</strong>.
          </p>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {error}
            </div>
          )}

          {!connected ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-deck-muted">Host</label>
                  <input
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    className="w-full rounded-lg border border-deck-border bg-deck-bg px-3 py-2 text-sm text-deck-text focus:border-deck-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-deck-muted">Puerto</label>
                  <input
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    inputMode="numeric"
                    className="w-full rounded-lg border border-deck-border bg-deck-bg px-3 py-2 text-sm text-deck-text focus:border-deck-primary focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-deck-muted">Contraseña</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="(opcional)"
                  className="w-full rounded-lg border border-deck-border bg-deck-bg px-3 py-2 text-sm text-deck-text placeholder:text-deck-muted focus:border-deck-primary focus:outline-none"
                />
              </div>
              <button
                onClick={handleConnect}
                disabled={busy}
                className="w-full rounded-lg bg-deck-primary px-4 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.99] disabled:opacity-50"
              >
                {busy ? 'Conectando…' : 'Conectar a OBS'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Conectado</span>
                <div className="flex gap-2">
                  <button
                    onClick={refreshStatus}
                    className="rounded-lg border border-deck-border px-3 py-1 text-xs text-deck-muted hover:text-deck-text"
                  >
                    Actualizar
                  </button>
                  <button
                    onClick={handleDisconnect}
                    disabled={busy}
                    className="rounded-lg border border-red-500/40 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    Desconectar
                  </button>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-deck-muted">
                  Escenas ({scenes.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {scenes.length === 0 && <span className="text-xs text-deck-muted">Sin escenas</span>}
                  {scenes.map((scene) => (
                    <span
                      key={scene}
                      className="rounded-md border border-deck-border bg-deck-bg px-2 py-1 text-xs text-deck-text"
                    >
                      {scene}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-deck-muted">
                  Fuentes ({inputs.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {inputs.length === 0 && <span className="text-xs text-deck-muted">Sin fuentes</span>}
                  {inputs.map((input) => (
                    <span
                      key={input}
                      className="rounded-md border border-deck-border bg-deck-bg px-2 py-1 text-xs text-deck-text"
                    >
                      {input}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
