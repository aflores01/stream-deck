import React, { useState } from 'react';
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import type { Control, ControlType, Page, Profile } from '@stream-deck/shared';
import { DraggableControl } from './DraggableControl';
import { DroppableGrid } from './DroppableGrid';
import { ControlPicker } from './ControlPicker';
import { PropertyEditor } from './PropertyEditor';
import { PageManager } from './PageManager';
import { useLayoutStore } from '../../stores/stores';

interface LayoutEditorProps {
  profile: Profile;
  columns: number;
  rows: number;
  onProfileChange: (profile: Profile) => void;
  onClose: () => void;
}

function createControl(type: ControlType, position: { x: number; y: number }): Control {
  const baseControl = {
    id: `control-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    label: `New ${type}`,
    position,
    size: { width: 1, height: 1 },
    style: {
      backgroundColor: '#3f3f46',
      textColor: '#fafafa',
      borderRadius: 12,
    },
    actionId: 'keyboard.shortcut',
    actionConfig: {},
  };

  switch (type) {
    case 'button':
      return { ...baseControl, type: 'button' };
    case 'slider':
      return {
        ...baseControl,
        type: 'slider',
        min: 0,
        max: 100,
        step: 5,
      };
    case 'knob':
      return {
        ...baseControl,
        type: 'knob',
        min: 0,
        max: 100,
        step: 1,
      };
    case 'display':
      return {
        ...baseControl,
        type: 'display',
        dataSource: 'text',
      };
    default:
      return { ...baseControl, type: 'button' };
  }
}

export function LayoutEditor({ profile, columns, rows, onProfileChange, onClose }: LayoutEditorProps) {
  const [editingControl, setEditingControl] = useState<Control | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [showPageManager, setShowPageManager] = useState(false);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const currentPage = profile.pages[currentPageIndex];

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || over.id !== 'layout-grid') return;

    // Calculate new position based on drop coordinates
    const dropRect = over.rect;
    const cellWidth = dropRect.width / columns;
    const cellHeight = dropRect.height / rows;

    const relativeX = event.delta.x - dropRect.left;
    const relativeY = event.delta.y - dropRect.top;

    const newX = Math.max(0, Math.min(columns - 1, Math.floor(relativeX / cellWidth)));
    const newY = Math.max(0, Math.min(rows - 1, Math.floor(relativeY / cellHeight)));

    // Find and update the dragged control
    const updatedControls = currentPage.controls.map((control) => {
      if (control.id === active.id) {
        return {
          ...control,
          position: { x: newX, y: newY },
        };
      }
      return control;
    });

    const updatedPages = [...profile.pages];
    updatedPages[currentPageIndex] = { ...currentPage, controls: updatedControls };
    onProfileChange({ ...profile, pages: updatedPages });
  };

  const handleAddControl = (type: ControlType) => {
    // Find first empty position
    const occupied = new Set(currentPage.controls.map((c) => `${c.position.x},${c.position.y}`));
    let newPosition = { x: 0, y: 0 };

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        if (!occupied.has(`${x},${y}`)) {
          newPosition = { x, y };
          break;
        }
      }
    }

    const newControl = createControl(type, newPosition);
    const updatedControls = [...currentPage.controls, newControl];
    const updatedPages = [...profile.pages];
    updatedPages[currentPageIndex] = { ...currentPage, controls: updatedControls };
    onProfileChange({ ...profile, pages: updatedPages });
    setEditingControl(newControl);
    setShowPicker(false);
  };

  const handleUpdateControl = (updatedControl: Control) => {
    const updatedControls = currentPage.controls.map((c) =>
      c.id === updatedControl.id ? updatedControl : c
    );
    const updatedPages = [...profile.pages];
    updatedPages[currentPageIndex] = { ...currentPage, controls: updatedControls };
    onProfileChange({ ...profile, pages: updatedPages });
    setEditingControl(null);
  };

  const handleDeleteControl = (controlId: string) => {
    const updatedControls = currentPage.controls.filter((c) => c.id !== controlId);
    const updatedPages = [...profile.pages];
    updatedPages[currentPageIndex] = { ...currentPage, controls: updatedControls };
    onProfileChange({ ...profile, pages: updatedPages });
    setEditingControl(null);
  };

  const handlePageAdd = () => {
    const newPage: Page = {
      id: `page-${Date.now()}`,
      name: `Page ${profile.pages.length + 1}`,
      controls: [],
    };
    onProfileChange({ ...profile, pages: [...profile.pages, newPage] });
  };

  const handlePageDelete = (pageIndex: number) => {
    const updatedPages = profile.pages.filter((_, i) => i !== pageIndex);
    onProfileChange({ ...profile, pages: updatedPages });
    if (currentPageIndex >= updatedPages.length) {
      setCurrentPageIndex(updatedPages.length - 1);
    }
  };

  const handlePageRename = (pageIndex: number, name: string) => {
    const updatedPages = [...profile.pages];
    updatedPages[pageIndex] = { ...updatedPages[pageIndex], name };
    onProfileChange({ ...profile, pages: updatedPages });
  };

  return (
    <div className="flex flex-col h-full bg-deck-bg">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-deck-surface border-b border-deck-border">
        <h2 className="text-lg font-semibold">Editor de Layout</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowPageManager(!showPageManager)}
            className="px-4 py-2 rounded-lg bg-deck-bg border border-deck-border text-sm text-deck-text btn-press"
          >
            📄 Páginas
          </button>
          <button
            onClick={() => setShowPicker(!showPicker)}
            className="px-4 py-2 rounded-lg bg-deck-primary text-white text-sm font-medium btn-press"
          >
            + Agregar Control
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-deck-bg border border-deck-border text-sm text-deck-text btn-press"
          >
            ✓ Terminar
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel - Control picker or Page manager */}
        {showPicker && (
          <div className="w-80 p-4 overflow-y-auto border-r border-deck-border">
            <ControlPicker onSelect={handleAddControl} />
          </div>
        )}

        {showPageManager && (
          <div className="w-80 p-4 overflow-y-auto border-r border-deck-border">
            <PageManager
              pages={profile.pages}
              activePageIndex={currentPageIndex}
              onPageChange={setCurrentPageIndex}
              onPageAdd={handlePageAdd}
              onPageDelete={handlePageDelete}
              onPageRename={handlePageRename}
            />
          </div>
        )}

        {/* Center - Grid */}
        <div className="flex-1 p-4 overflow-auto">
          <DndContext onDragEnd={handleDragEnd}>
            <DroppableGrid columns={columns} rows={rows}>
              {currentPage.controls.map((control) => (
                <DraggableControl
                  key={control.id}
                  control={control}
                  onEdit={setEditingControl}
                />
              ))}
            </DroppableGrid>
          </DndContext>

          {currentPage.controls.length === 0 && !showPicker && (
            <div className="flex items-center justify-center h-full text-deck-muted">
              <div className="text-center">
                <div className="text-4xl mb-2">🎛️</div>
                <div className="text-sm">No hay controles en esta página</div>
                <div className="text-xs mt-1">Haz clic en "Agregar Control" para comenzar</div>
              </div>
            </div>
          )}
        </div>

        {/* Right panel - Property editor */}
        {editingControl && (
          <div className="w-80 p-4 overflow-y-auto border-l border-deck-border">
            <PropertyEditor
              control={editingControl}
              onSave={handleUpdateControl}
              onCancel={() => setEditingControl(null)}
              onDelete={handleDeleteControl}
            />
          </div>
        )}
      </div>
    </div>
  );
}
