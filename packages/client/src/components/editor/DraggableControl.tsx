import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Control } from '@stream-deck/shared';
import { ControlIcon } from '../ControlIcon';
import {
  getControlBackground,
  getControlTextColor,
} from '../../lib/controlStyles';

interface DraggableControlProps {
  control: Control;
  onEdit: (control: Control) => void;
}

export function DraggableControl({ control, onEdit }: DraggableControlProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: control.id,
    data: { control },
  });

  const style: React.CSSProperties = {
    gridColumn: `${control.position.x + 1} / span ${control.size.width}`,
    gridRow: `${control.position.y + 1} / span ${control.size.height}`,
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.45 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="relative h-full w-full cursor-move touch-none"
    >
      <div
        className="deck-key deck-key-editable h-full w-full"
        style={
          {
            '--key-color': getControlBackground(control),
            '--key-text': getControlTextColor(control),
          } as React.CSSProperties
        }
        onDoubleClick={(e) => {
          e.stopPropagation();
          onEdit(control);
        }}
      >
        <span className="deck-key-icon" aria-hidden="true">
          <ControlIcon actionId={control.actionId} iconUrl={control.style.iconUrl} />
        </span>
        <span className="deck-key-label">{control.label}</span>

        <span className="absolute top-1 right-1 text-[8px] uppercase tracking-wider opacity-50">
          {control.type}
        </span>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onEdit(control);
          }}
          className="absolute bottom-1 right-1 h-5 w-5 grid place-items-center rounded-md bg-black/40 text-white/80 text-[10px]"
          aria-label={`Editar ${control.label}`}
        >
          ✎
        </button>
      </div>
    </div>
  );
}
