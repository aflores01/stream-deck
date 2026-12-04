import React from 'react';
import { useDroppable } from '@dnd-kit/core';

interface DroppableGridProps {
  columns: number;
  rows: number;
  children: React.ReactNode;
}

export function DroppableGrid({ columns, rows, children }: DroppableGridProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: 'layout-grid',
  });

  return (
    <div
      ref={setNodeRef}
      className={`grid gap-2 p-2 h-full transition-colors ${
        isOver ? 'bg-deck-primary/10' : ''
      }`}
      style={{
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {children}
    </div>
  );
}
