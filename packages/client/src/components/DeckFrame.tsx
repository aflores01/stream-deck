import React, { useEffect, useRef, useState } from 'react';
import { useConnectionStore } from '../stores/stores';
import { ThemeToggle } from './ThemeToggle';

interface DeckFrameProps {
  columns: number;
  rows: number;
  profileName?: string;
  onEdit: () => void;
  onProfiles: () => void;
  onServers: () => void;
  onObs: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const MAX_WIDTH = 980;

const statusClass: Record<string, string> = {
  connected: 'connected',
  connecting: 'connecting',
  disconnected: 'disconnected',
  error: 'error',
};

export function DeckFrame({
  columns,
  rows,
  profileName,
  onEdit,
  onProfiles,
  onServers,
  onObs,
  footer,
  children,
}: DeckFrameProps) {
  const status = useConnectionStore((s) => s.status);
  const stageRef = useRef<HTMLDivElement>(null);
  const [deviceWidth, setDeviceWidth] = useState<number | null>(null);

  // Keep the key area proportional to the grid so keys stay square-ish.
  const aspect = columns / (rows + 0.68);

  // Measure the stage ourselves instead of relying on viewport units + CSS min().
  // iOS WebKit resolves percentages inside grid auto tracks and dvh poorly,
  // which made the deck tiny in landscape and clipped in portrait.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const cs = getComputedStyle(el);
      const padX = parseFloat(cs.paddingLeft || '0') + parseFloat(cs.paddingRight || '0');
      const padY = parseFloat(cs.paddingTop || '0') + parseFloat(cs.paddingBottom || '0');
      const availW = Math.max(0, el.clientWidth - padX);
      const availH = Math.max(0, el.clientHeight - padY);

      let width = Math.min(availW, MAX_WIDTH);
      if (width / aspect > availH) {
        width = availH * aspect;
      }

      if (width > 0) {
        setDeviceWidth(Math.floor(width));
      }
    };

    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('orientationchange', update);
    window.addEventListener('resize', update);

    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', update);
      window.removeEventListener('resize', update);
    };
  }, [aspect]);

  return (
    <div ref={stageRef} className="deck-stage safe-top safe-bottom">
      <div
        className="deck-device"
        style={{
          width: deviceWidth ? `${deviceWidth}px` : 'min(100%, 980px)',
          aspectRatio: `${columns} / ${rows + 0.68}`,
        }}
      >
        <div className="deck-topbar">
          <div className="deck-brand">
            <span className={`deck-led ${statusClass[status] ?? 'disconnected'}`} />
            <div className="deck-brand-text">
              <span className="deck-brand-kicker">Stream Deck</span>
              <span className="deck-brand-name">{profileName || 'Sin perfil'}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="deck-tool-btn"
              onClick={onObs}
              title="OBS Studio"
              aria-label="OBS Studio"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="6" width="13" height="12" rx="2" />
                <path d="M16 10l5-3v10l-5-3" />
              </svg>
            </button>

            <button
              type="button"
              className="deck-tool-btn"
              onClick={onServers}
              title="Servidores"
              aria-label="Servidores"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="7" rx="2" />
                <rect x="3" y="13" width="18" height="7" rx="2" />
                <path d="M7 7.5h.01M7 16.5h.01" />
              </svg>
            </button>

            <button
              type="button"
              className="deck-tool-btn"
              onClick={onProfiles}
              title="Perfiles"
              aria-label="Perfiles"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            <button
              type="button"
              className="deck-tool-btn"
              onClick={onEdit}
              title="Editar layout"
              aria-label="Editar layout"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>

            <ThemeToggle />
          </div>
        </div>

        {children}

        <div className="deck-chin">
          <span className="deck-wordmark">Web</span>
          {footer}
          <span className="deck-wordmark">MK.I</span>
        </div>
      </div>

      <span className="deck-rotate-hint">↻ Gira el dispositivo para teclas más grandes</span>
    </div>
  );
}
