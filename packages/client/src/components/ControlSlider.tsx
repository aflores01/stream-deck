import React from 'react';
import type { Control } from '@stream-deck/shared';
import { useLayoutStore } from '../stores/stores';
import { getControlBackground, getControlTextColor } from '../lib/controlStyles';

interface ControlSliderProps {
  control: Control & { type: 'slider' };
  onChange: (controlId: string, value: number) => void;
}

export function ControlSlider({ control, onChange }: ControlSliderProps) {
  const controlStates = useLayoutStore((s) => s.controlStates);
  const state = controlStates.get(control.id);

  const currentValue = state?.value ?? (control.min + control.max) / 2;
  const percentage = Math.min(
    100,
    Math.max(0, ((currentValue - control.min) / (control.max - control.min)) * 100),
  );

  return (
    <div
      className="deck-key deck-slider"
      style={
        {
          '--key-color': getControlBackground(control),
          '--key-text': getControlTextColor(control),
          gridColumn: `${control.position.x + 1} / span ${control.size.width}`,
          gridRow: `${control.position.y + 1} / span ${control.size.height}`,
        } as React.CSSProperties
      }
    >
      <div className="deck-slider-head">
        <span>{control.label}</span>
        <span className="deck-value">{Math.round(currentValue)}</span>
      </div>

      <div className="deck-fader">
        <div className="deck-fader-track">
          <div className="deck-fader-fill" style={{ width: `${percentage}%` }} />
        </div>
        <div className="deck-fader-thumb" style={{ left: `${percentage}%` }} />
        <input
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={currentValue}
          onChange={(e) => onChange(control.id, parseFloat(e.target.value))}
          className="deck-fader-input"
          aria-label={control.label}
        />
      </div>
    </div>
  );
}
