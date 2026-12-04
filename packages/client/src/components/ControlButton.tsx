import React from 'react';
import type { Control } from '@stream-deck/shared';
import { useLayoutStore } from '../stores/stores';
import { ControlIcon } from './ControlIcon';
import {
  getControlBackground,
  getControlTextColor,
} from '../lib/controlStyles';

interface ControlButtonProps {
  control: Control;
  onPress: (controlId: string) => void;
}

export function ControlButton({ control, onPress }: ControlButtonProps) {
  const controlStates = useLayoutStore((s) => s.controlStates);
  const state = controlStates.get(control.id);

  const isActive = Boolean(state?.active);
  const label = state?.label || control.label;
  const iconUrl = state?.iconUrl || control.style.iconUrl;

  const keyColor = isActive
    ? state?.color || '#4f46e5'
    : getControlBackground(control);

  const textColor = getControlTextColor(control);

  const handlePress = (e: React.PointerEvent) => {
    e.preventDefault();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(8);
    }
    onPress(control.id);
  };

  return (
    <button
      type="button"
      className={`deck-key ${isActive ? 'is-active' : ''}`}
      style={
        {
          '--key-color': keyColor,
          '--key-text': textColor,
          gridColumn: `${control.position.x + 1} / span ${control.size.width}`,
          gridRow: `${control.position.y + 1} / span ${control.size.height}`,
        } as React.CSSProperties
      }
      onPointerDown={handlePress}
      aria-label={label}
    >
      <span className="deck-key-icon" aria-hidden="true">
        <ControlIcon actionId={control.actionId} iconUrl={iconUrl} />
      </span>
      <span className="deck-key-label">{label}</span>
    </button>
  );
}
