import React, { useState } from 'react';
import {
  formatShortcut,
  isModifierKey,
  keyToToken,
  modifiersFromEvent,
} from '../../lib/keyboard';

interface ShortcutRecorderProps {
  value: string[];
  onChange: (keys: string[]) => void;
}

export function ShortcutRecorder({ value, onChange }: ShortcutRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [preview, setPreview] = useState<string[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.key === 'Escape') {
      setRecording(false);
      setPreview([]);
      (e.currentTarget as HTMLDivElement).blur();
      return;
    }

    if (isModifierKey(e.key)) {
      setPreview(modifiersFromEvent(e));
      return;
    }

    const token = keyToToken(e.key);
    const mods = modifiersFromEvent(e);
    if (!token) return;

    onChange([...mods, token]);
    setRecording(false);
    setPreview([]);
    (e.currentTarget as HTMLDivElement).blur();
  };

  const displayed = recording && preview.length > 0 ? preview : value;

  return (
    <div className="space-y-2">
      <div
        tabIndex={0}
        role="button"
        onFocus={() => {
          setRecording(true);
          setPreview([]);
        }}
        onBlur={() => {
          setRecording(false);
          setPreview([]);
        }}
        onKeyDown={handleKeyDown}
        className={`flex min-h-[44px] items-center justify-center rounded-lg border px-3 py-2 text-sm text-center cursor-pointer transition-colors focus:outline-none ${
          recording
            ? 'border-deck-primary bg-deck-primary/10 text-deck-text'
            : 'border-deck-border bg-deck-bg text-deck-text hover:border-deck-primary/60'
        }`}
      >
        {displayed.length > 0 ? (
          <kbd className="font-mono text-sm">{formatShortcut(displayed)}</kbd>
        ) : (
          <span className="text-deck-muted">
            {recording ? 'Pulsa una combinación… (Esc cancela)' : 'Haz clic y pulsa una combinación'}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[10px] text-deck-muted">
          {recording ? 'Grabando…' : 'Se envía vía xdotool / osascript'}
        </span>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[10px] text-deck-muted hover:text-red-400"
          >
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
}
