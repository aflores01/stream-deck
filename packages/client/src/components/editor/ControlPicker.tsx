import React from 'react';
import type { ControlType } from '@stream-deck/shared';

interface ControlPickerProps {
  onSelect: (type: ControlType) => void;
}

const controlTypes: Array<{
  type: ControlType;
  label: string;
  icon: string;
  description: string;
}> = [
  {
    type: 'button',
    label: 'Button',
    icon: '⬜',
    description: 'Botón con acción al presionar',
  },
  {
    type: 'slider',
    label: 'Slider',
    icon: '📊',
    description: 'Control deslizante para valores',
  },
  {
    type: 'knob',
    label: 'Knob',
    icon: '🎛️',
    description: 'Perilla rotativa (próximamente)',
  },
  {
    type: 'display',
    label: 'Display',
    icon: '📺',
    description: 'Pantalla de información (próximamente)',
  },
];

export function ControlPicker({ onSelect }: ControlPickerProps) {
  return (
    <div className="p-4 bg-deck-surface rounded-lg">
      <h3 className="text-sm font-medium text-deck-muted mb-3">Agregar Control</h3>
      <div className="grid grid-cols-2 gap-2">
        {controlTypes.map(({ type, label, icon, description }) => (
          <button
            key={type}
            onClick={() => onSelect(type)}
            className="flex flex-col items-center p-3 rounded-lg bg-deck-bg border border-deck-border hover:border-deck-primary transition-colors btn-press"
          >
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-xs font-medium">{label}</div>
            <div className="text-xs text-deck-muted mt-1 text-center">
              {description}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
