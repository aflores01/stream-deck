import React, { useState } from 'react';
import type { Page } from '@stream-deck/shared';

interface PageManagerProps {
  pages: Page[];
  activePageIndex: number;
  onPageChange: (pageIndex: number) => void;
  onPageAdd: () => void;
  onPageDelete: (pageIndex: number) => void;
  onPageRename: (pageIndex: number, name: string) => void;
}

export function PageManager({
  pages,
  activePageIndex,
  onPageChange,
  onPageAdd,
  onPageDelete,
  onPageRename,
}: PageManagerProps) {
  const [editingPage, setEditingPage] = useState<number | null>(null);
  const [newPageName, setNewPageName] = useState('');

  const handleRename = (index: number) => {
    if (newPageName.trim()) {
      onPageRename(index, newPageName.trim());
      setEditingPage(null);
      setNewPageName('');
    }
  };

  return (
    <div className="p-4 bg-deck-surface rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-deck-muted">Páginas</h3>
        <button
          onClick={onPageAdd}
          className="px-2 py-1 rounded bg-deck-primary text-white text-xs btn-press"
        >
          + Agregar
        </button>
      </div>

      <div className="space-y-2">
        {pages.map((page, index) => (
          <div
            key={page.id}
            className={`flex items-center justify-between p-2 rounded-lg border transition-colors ${
              index === activePageIndex
                ? 'bg-deck-primary/10 border-deck-primary'
                : 'bg-deck-bg border-deck-border hover:border-deck-primary/50'
            }`}
          >
            {editingPage === index ? (
              <input
                type="text"
                value={newPageName}
                onChange={(e) => setNewPageName(e.target.value)}
                onBlur={() => handleRename(index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename(index);
                  if (e.key === 'Escape') setEditingPage(null);
                }}
                autoFocus
                className="flex-1 px-2 py-1 rounded bg-deck-surface border border-deck-border text-sm text-deck-text focus:outline-none focus:border-deck-primary"
              />
            ) : (
              <>
                <button
                  onClick={() => onPageChange(index)}
                  className="flex-1 text-left text-sm"
                >
                  <div className="font-medium">{page.name}</div>
                  <div className="text-xs text-deck-muted">
                    {page.controls.length} {page.controls.length === 1 ? 'control' : 'controles'}
                  </div>
                </button>
                <div className="flex gap-1 ml-2">
                  <button
                    onClick={() => {
                      setEditingPage(index);
                      setNewPageName(page.name);
                    }}
                    className="px-2 py-1 rounded text-xs text-deck-muted hover:text-deck-primary"
                  >
                    ✏️
                  </button>
                  {pages.length > 1 && (
                    <button
                      onClick={() => {
                        if (confirm(`¿Eliminar página "${page.name}"?`)) {
                          onPageDelete(index);
                        }
                      }}
                      className="px-2 py-1 rounded text-xs text-red-500 hover:text-red-400"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
