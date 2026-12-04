import React, { useState } from 'react';
import type { Profile, ProfileSummary } from '@stream-deck/shared';
import { ProfileExporter } from './ProfileExporter';

interface ProfileManagerProps {
  profiles: ProfileSummary[];
  activeProfileId?: string;
  activeProfile?: Profile | null;
  onLoadProfile: (profileId: string) => void;
  onCreateProfile: (name: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onSaveProfile: () => void;
  onImportProfile: (profile: Profile) => void;
  onClose: () => void;
}

export function ProfileManager({
  profiles,
  activeProfileId,
  activeProfile,
  onLoadProfile,
  onCreateProfile,
  onDeleteProfile,
  onSaveProfile,
  onImportProfile,
  onClose,
}: ProfileManagerProps) {
  const [newProfileName, setNewProfileName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleCreate = () => {
    if (newProfileName.trim()) {
      onCreateProfile(newProfileName.trim());
      setNewProfileName('');
      setShowCreateForm(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-deck-surface rounded-lg max-w-md w-full max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-deck-border">
          <h2 className="text-lg font-semibold">Gestionar Perfiles</h2>
          <button
            onClick={onClose}
            className="text-deck-muted hover:text-deck-text"
          >
            ✕
          </button>
        </div>

        {/* Profile list */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {profiles.map((profile) => (
              <div
                key={profile.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  profile.id === activeProfileId
                    ? 'bg-deck-primary/10 border-deck-primary'
                    : 'bg-deck-bg border-deck-border hover:border-deck-primary/50'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{profile.name}</span>
                    {profile.id === activeProfileId && (
                      <span className="text-xs bg-deck-primary text-white px-2 py-0.5 rounded">
                        Activo
                      </span>
                    )}
                  </div>
                  {profile.description && (
                    <div className="text-xs text-deck-muted mt-1">
                      {profile.description}
                    </div>
                  )}
                  <div className="text-xs text-deck-muted mt-1">
                    {profile.pageCount} {profile.pageCount === 1 ? 'página' : 'páginas'}
                  </div>
                </div>
                <div className="flex gap-2 ml-2">
                  {profile.id !== activeProfileId && (
                    <button
                      onClick={() => onLoadProfile(profile.id)}
                      className="px-3 py-1 rounded bg-deck-primary text-white text-xs btn-press"
                    >
                      Cargar
                    </button>
                  )}
                  {profiles.length > 1 && (
                    <button
                      onClick={() => {
                        if (confirm(`¿Eliminar perfil "${profile.name}"?`)) {
                          onDeleteProfile(profile.id);
                        }
                      }}
                      className="px-3 py-1 rounded bg-red-500/20 text-red-500 text-xs btn-press"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Create new profile */}
          {showCreateForm ? (
            <div className="mt-4 p-3 rounded-lg bg-deck-bg border border-deck-border">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="Nombre del nuevo perfil"
                className="w-full px-3 py-2 rounded-lg bg-deck-surface border border-deck-border text-sm text-deck-text focus:outline-none focus:border-deck-primary"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreate();
                  if (e.key === 'Escape') setShowCreateForm(false);
                }}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleCreate}
                  disabled={!newProfileName.trim()}
                  className="flex-1 px-3 py-2 rounded bg-deck-primary text-white text-sm btn-press disabled:opacity-50"
                >
                  Crear
                </button>
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewProfileName('');
                  }}
                  className="flex-1 px-3 py-2 rounded bg-deck-surface border border-deck-border text-sm btn-press"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCreateForm(true)}
              className="w-full mt-4 p-3 rounded-lg border-2 border-dashed border-deck-border hover:border-deck-primary text-deck-muted hover:text-deck-primary transition-colors btn-press"
            >
              + Crear nuevo perfil
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-deck-border space-y-3">
          <button
            onClick={onSaveProfile}
            className="w-full px-4 py-2 rounded-lg bg-deck-primary text-white text-sm font-medium btn-press"
          >
            💾 Guardar Cambios Actuales
          </button>

          {activeProfile && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-[0.15em] text-deck-muted">
                Exportar / Importar
              </span>
              <ProfileExporter profile={activeProfile} onImport={onImportProfile} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
