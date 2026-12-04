import React, { useState, useCallback } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { useConnectionStore, useLayoutStore } from './stores/stores';
import { ServerBrowser } from './components/ServerBrowser';
import { LayoutGrid } from './components/LayoutGrid';
import { PageIndicator } from './components/PageIndicator';
import { DeckFrame } from './components/DeckFrame';
import { LayoutEditor } from './components/editor/LayoutEditor';
import { ProfileManager } from './components/ProfileManager';
import { ObsManager } from './components/ObsManager';
import type { Profile } from '@stream-deck/shared';

type DeckUIProps = {
  send: (msg: any) => void;
  onChangeServer: () => void;
};

function DeckUI({ send, onChangeServer }: DeckUIProps) {
  const layout = useLayoutStore((s) => s.layout);
  const activeProfile = useLayoutStore((s) => s.activeProfile);
  const profiles = useLayoutStore((s) => s.profiles);
  const activePageIndex = useLayoutStore((s) => s.activePageIndex);
  const setActivePage = useLayoutStore((s) => s.setActivePage);
  const setActiveProfile = useLayoutStore((s) => s.setActiveProfile);

  const [isEditing, setIsEditing] = useState(false);
  const [showProfileManager, setShowProfileManager] = useState(false);
  const [showObs, setShowObs] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Profile | null>(null);

  const handleButtonPress = useCallback((controlId: string) => {
    send({ type: 'button:press', controlId });
    setTimeout(() => {
      send({ type: 'button:release', controlId });
    }, 100);
  }, [send]);

  const handleSliderChange = useCallback((controlId: string, value: number) => {
    send({ type: 'slider:change', controlId, value });
  }, [send]);

  const handlePageChange = useCallback((pageIndex: number) => {
    setActivePage(pageIndex);
    send({ type: 'page:switch', pageIndex });
  }, [send, setActivePage]);

  const handlePageEdit = useCallback((updatedProfile: Profile) => {
    setEditedProfile(updatedProfile);
  }, []);

  const handleEditComplete = useCallback(() => {
    if (editedProfile) {
      send({ type: 'profile:save', profile: editedProfile });
      setActiveProfile(editedProfile);
    }
    setIsEditing(false);
    setEditedProfile(null);
  }, [editedProfile, send, setActiveProfile]);

  const handleLoadProfile = useCallback((profileId: string) => {
    send({ type: 'profile:load', profileId });
    setShowProfileManager(false);
  }, [send]);

  const handleCreateProfile = useCallback((name: string) => {
    const newProfile: Profile = {
      id: `profile-${Date.now()}`,
      name,
      description: '',
      pages: [
        {
          id: `page-${Date.now()}`,
          name: 'Page 1',
          controls: [],
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    send({ type: 'profile:save', profile: newProfile });
    send({ type: 'profile:list' });
  }, [send]);

  const handleDeleteProfile = useCallback((profileId: string) => {
    send({ type: 'profile:delete', profileId });
  }, [send]);

  const handleSaveCurrentProfile = useCallback(() => {
    if (activeProfile) {
      send({ type: 'profile:save', profile: activeProfile });
    }
  }, [activeProfile, send]);

  const currentPage = editedProfile?.pages[activePageIndex] || activeProfile?.pages[activePageIndex];
  const status = useConnectionStore((s) => s.status);

  if (isEditing && (editedProfile || activeProfile) && layout) {
    return (
      <LayoutEditor
        profile={(editedProfile || activeProfile)!}
        columns={layout.columns}
        rows={layout.rows}
        onProfileChange={handlePageEdit}
        onClose={handleEditComplete}
      />
    );
  }

  return (
    <>
      <DeckFrame
        columns={layout?.columns ?? 5}
        rows={layout?.rows ?? 3}
        profileName={activeProfile?.name}
        onEdit={() => setIsEditing(true)}
        onProfiles={() => setShowProfileManager(true)}
        onServers={onChangeServer}
        onObs={() => setShowObs(true)}
        footer={
          <PageIndicator
            currentPage={activePageIndex}
            totalPages={layout?.totalPages || 1}
            onPageChange={handlePageChange}
          />
        }
      >
        {currentPage && layout ? (
          <LayoutGrid
            page={currentPage}
            columns={layout.columns}
            rows={layout.rows}
            onButtonPress={handleButtonPress}
            onSliderChange={handleSliderChange}
          />
        ) : (
          <div className="flex-1 grid place-items-center text-deck-muted text-sm">
            {status === 'connecting' ? 'Conectando…' : 'Cargando perfil…'}
          </div>
        )}
      </DeckFrame>

      {showProfileManager && (
        <ProfileManager
          profiles={profiles}
          activeProfileId={activeProfile?.id}
          activeProfile={activeProfile}
          onLoadProfile={handleLoadProfile}
          onCreateProfile={handleCreateProfile}
          onDeleteProfile={handleDeleteProfile}
          onSaveProfile={handleSaveCurrentProfile}
          onImportProfile={(profile) => {
            send({ type: 'profile:save', profile });
            setActiveProfile(profile);
          }}
          onClose={() => setShowProfileManager(false)}
        />
      )}

      {showObs && <ObsManager onClose={() => setShowObs(false)} />}
    </>
  );
}

const LOOPBACK_HOSTS = ['localhost', '127.0.0.1', '::1', '[::1]'];

function isLoopbackHost(host: string): boolean {
  return LOOPBACK_HOSTS.includes(host.toLowerCase());
}

function resolveInitialServer(): string | null {
  const params = new URLSearchParams(window.location.search);

  // Explicit browsing mode
  if (params.get('browse')) return null;

  // Deep link: ?server=ws://host:3849/ws
  const fromParam = params.get('server');
  if (fromParam) return fromParam;

  // Previously chosen server (ignore stale localhost entries when opened from another device)
  const saved = localStorage.getItem('deck.server');
  if (saved) {
    try {
      const savedHost = new URL(saved).hostname;
      const pageIsLoopback = isLoopbackHost(window.location.hostname);
      if (!isLoopbackHost(savedHost) || pageIsLoopback) {
        return saved;
      }
    } catch {
      return saved;
    }
  }

  // Default: the machine that served this page (same host, backend port)
  const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${window.location.hostname}:3849/ws`;
}

function App() {
  const [serverUrl, setServerUrl] = useState<string | null>(resolveInitialServer);
  const [showBrowser, setShowBrowser] = useState(false);
  const { send } = useWebSocket(serverUrl);

  const handleConnect = useCallback((url: string) => {
    try {
      localStorage.setItem('deck.server', url);
    } catch {
      /* ignore private mode */
    }
    setServerUrl(url);
    setShowBrowser(false);
  }, []);

  if (!serverUrl || showBrowser) {
    return (
      <ServerBrowser
        onConnect={handleConnect}
        canCancel={Boolean(serverUrl)}
        onCancel={() => setShowBrowser(false)}
      />
    );
  }

  return <DeckUI send={send} onChangeServer={() => setShowBrowser(true)} />;
}

export default App;
