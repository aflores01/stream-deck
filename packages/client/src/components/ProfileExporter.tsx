import React, { useRef } from 'react';
import type { Profile } from '@stream-deck/shared';

interface ProfileExporterProps {
  profile: Profile;
  onImport: (profile: Profile) => void;
}

export function ProfileExporter({ profile, onImport }: ProfileExporterProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const dataStr = JSON.stringify(profile, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.name.replace(/\s+/g, '_')}.json`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedProfile = JSON.parse(e.target?.result as string) as Profile;

        if (!importedProfile.id || !importedProfile.name || !importedProfile.pages) {
          throw new Error('Invalid profile structure');
        }

        if (confirm(`¿Importar perfil "${importedProfile.name}"? Esto reemplazará el perfil actual.`)) {
          onImport(importedProfile);
        }
      } catch (err) {
        alert('Error al importar el perfil: ' + (err as Error).message);
      }
    };
    reader.readAsText(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleExport}
        className="deck-tool-btn"
        title="Exportar perfil"
        aria-label="Exportar perfil"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="deck-tool-btn"
        title="Importar perfil"
        aria-label="Importar perfil"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15V3" />
          <path d="m7 8 5-5 5 5" />
          <path d="M5 21h14" />
        </svg>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />
    </>
  );
}
