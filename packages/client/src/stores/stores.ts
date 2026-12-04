import { create } from 'zustand';
import type { ServerMessage, ControlState, Layout, Profile, ProfileSummary, ServerInfo } from '@stream-deck/shared';

interface ConnectionState {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  serverUrl: string;
  serverInfo: ServerInfo | null;
  lastError: string | null;
  reconnectAttempts: number;

  setConnected: (url: string) => void;
  setConnecting: () => void;
  setDisconnected: () => void;
  setError: (error: string) => void;
  setServerInfo: (info: ServerInfo) => void;
  incrementReconnectAttempts: () => void;
  resetReconnectAttempts: () => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  status: 'disconnected',
  serverUrl: '',
  serverInfo: null,
  lastError: null,
  reconnectAttempts: 0,

  setConnected: (url) => set({ status: 'connected', serverUrl: url, lastError: null }),
  setConnecting: () => set({ status: 'connecting' }),
  setDisconnected: () => set({ status: 'disconnected' }),
  setError: (error) => set({ status: 'error', lastError: error }),
  setServerInfo: (info) => set({ serverInfo: info }),
  incrementReconnectAttempts: () => set((s) => ({ reconnectAttempts: s.reconnectAttempts + 1 })),
  resetReconnectAttempts: () => set({ reconnectAttempts: 0 }),
}));

// Layout store - manages the current layout state
interface LayoutState {
  layout: Layout | null;
  profiles: ProfileSummary[];
  activeProfile: Profile | null;
  controlStates: Map<string, ControlState>;
  activePageIndex: number;

  setLayout: (layout: Layout) => void;
  setProfiles: (profiles: ProfileSummary[]) => void;
  setActiveProfile: (profile: Profile) => void;
  updateControlState: (controlId: string, state: ControlState) => void;
  setActivePage: (pageIndex: number) => void;
  updateProfile: (profile: Profile) => void;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  layout: null,
  profiles: [],
  activeProfile: null,
  controlStates: new Map(),
  activePageIndex: 0,

  setLayout: (layout) => set({ layout }),
  setProfiles: (profiles) => set({ profiles }),
  setActiveProfile: (profile) => set({ activeProfile: profile }),
  updateControlState: (controlId, state) => set((s) => {
    const newStates = new Map(s.controlStates);
    const previous = newStates.get(controlId) ?? { controlId };
    // Merge so a release update (active:false) doesn't drop value/color/label.
    newStates.set(controlId, { ...previous, ...state, controlId });
    return { controlStates: newStates };
  }),
  setActivePage: (pageIndex) => set({ activePageIndex: pageIndex }),
  updateProfile: (profile) => set({ activeProfile: profile }),
}));
