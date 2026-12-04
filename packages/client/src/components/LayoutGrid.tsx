import React from 'react';
import type { Page, Control } from '@stream-deck/shared';
import { ControlButton } from './ControlButton';
import { ControlSlider } from './ControlSlider';

interface LayoutGridProps {
  page: Page;
  columns: number;
  rows: number;
  onButtonPress: (controlId: string) => void;
  onSliderChange: (controlId: string, value: number) => void;
}

export function LayoutGrid({ page, columns, rows, onButtonPress, onSliderChange }: LayoutGridProps) {
  return (
    <div
      className="deck-keys"
      style={{
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {page.controls.map((control) => {
        switch (control.type) {
          case 'button':
            return (
              <ControlButton
                key={control.id}
                control={control}
                onPress={onButtonPress}
              />
            );
          case 'slider':
            return (
              <ControlSlider
                key={control.id}
                control={control}
                onChange={onSliderChange}
              />
            );
          case 'knob':
            return <div key={control.id} className="deck-key" />;
          case 'display':
            return <div key={control.id} className="deck-key" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
