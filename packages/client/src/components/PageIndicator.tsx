import React from 'react';

interface PageIndicatorProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (pageIndex: number) => void;
}

export function PageIndicator({ currentPage, totalPages, onPageChange }: PageIndicatorProps) {
  if (totalPages <= 1) {
    return (
      <div className="deck-dots">
        <span className="deck-dot active" />
      </div>
    );
  }

  return (
    <div className="deck-nav">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(0, currentPage - 1))}
        disabled={currentPage === 0}
        className="deck-nav-btn"
        aria-label="Página anterior"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <div className="deck-dots">
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onPageChange(i)}
            className={`deck-dot ${i === currentPage ? 'active' : ''}`}
            aria-label={`Ir a página ${i + 1}`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
        disabled={currentPage === totalPages - 1}
        className="deck-nav-btn"
        aria-label="Página siguiente"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}
