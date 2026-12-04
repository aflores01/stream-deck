import React from 'react';
import { ShortcutRecorder } from './ShortcutRecorder';
import { formatShortcut } from '../../lib/keyboard';

export interface MacroStep {
  keys: string[];
  delay?: number;
}

interface MacroEditorProps {
  steps: MacroStep[];
  onChange: (steps: MacroStep[]) => void;
}

export function MacroEditor({ steps, onChange }: MacroEditorProps) {
  const update = (index: number, patch: Partial<MacroStep>) => {
    const next = steps.map((step, i) => (i === index ? { ...step, ...patch } : step));
    onChange(next);
  };

  const addStep = () => {
    onChange([...steps, { keys: [], delay: 100 }]);
  };

  const removeStep = (index: number) => {
    onChange(steps.filter((_, i) => i !== index));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {steps.length === 0 && (
        <p className="text-xs text-deck-muted">
          Añade pasos para crear una macro (secuencia de atajos).
        </p>
      )}

      {steps.map((step, index) => (
        <div key={index} className="rounded-lg border border-deck-border bg-deck-bg p-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-deck-muted">
              Paso {index + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="h-6 w-6 grid place-items-center rounded text-xs text-deck-muted hover:text-deck-text disabled:opacity-30"
                aria-label="Subir paso"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === steps.length - 1}
                className="h-6 w-6 grid place-items-center rounded text-xs text-deck-muted hover:text-deck-text disabled:opacity-30"
                aria-label="Bajar paso"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeStep(index)}
                className="h-6 w-6 grid place-items-center rounded text-xs text-red-400 hover:text-red-300"
                aria-label="Eliminar paso"
              >
                ✕
              </button>
            </div>
          </div>

          <ShortcutRecorder
            value={step.keys}
            onChange={(keys) => update(index, { keys })}
          />

          <div className="flex items-center gap-2">
            <label className="text-[10px] text-deck-muted">Espera</label>
            <input
              type="number"
              min={0}
              step={50}
              value={step.delay ?? 0}
              onChange={(e) => update(index, { delay: Math.max(0, parseInt(e.target.value) || 0) })}
              className="w-20 rounded bg-deck-surface border border-deck-border px-2 py-1 text-xs text-deck-text focus:outline-none focus:border-deck-primary"
            />
            <span className="text-[10px] text-deck-muted">ms</span>
            <span className="ml-auto text-[10px] text-deck-muted">
              {step.keys.length > 0 ? formatShortcut(step.keys) : 'sin atajo'}
            </span>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addStep}
        className="w-full rounded-lg border border-dashed border-deck-border py-2 text-xs text-deck-muted hover:border-deck-primary hover:text-deck-primary"
      >
        + Añadir paso
      </button>
    </div>
  );
}
