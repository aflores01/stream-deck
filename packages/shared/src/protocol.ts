// ============================================================
// Tipos de Control (UI elements)
// ============================================================

export type ControlType = 'button' | 'slider' | 'knob' | 'display';

export interface ControlPosition {
  x: number;
  y: number;
}

export interface ControlSize {
  width: number;
  height: number;
}

export interface ControlStyle {
  backgroundColor?: string;
  textColor?: string;
  iconUrl?: string;
  iconSize?: 'small' | 'medium' | 'large';
  borderRadius?: number;
  fontSize?: number;
}

export interface ControlBase {
  id: string;
  type: ControlType;
  label: string;
  position: ControlPosition;
  size: ControlSize;
  style: ControlStyle;
  actionId: string;
  actionConfig: Record<string, unknown>;
}

export interface ButtonControl extends ControlBase {
  type: 'button';
}

export interface SliderControl extends ControlBase {
  type: 'slider';
  min: number;
  max: number;
  step: number;
}

export interface KnobControl extends ControlBase {
  type: 'knob';
  min: number;
  max: number;
  step: number;
}

export interface DisplayControl extends ControlBase {
  type: 'display';
  dataSource: string;
}

export type Control = ButtonControl | SliderControl | KnobControl | DisplayControl;

// ============================================================
// Tipos de Acción
// ============================================================

export type ActionType =
  | 'keyboard.shortcut'
  | 'keyboard.hotkey'
  | 'keyboard.macro'
  | 'multimedia.play'
  | 'multimedia.pause'
  | 'multimedia.next'
  | 'multimedia.previous'
  | 'multimedia.volume.up'
  | 'multimedia.volume.down'
  | 'multimedia.volume.set'
  | 'multimedia.mute'
  | 'mic.mute'
  | 'mic.volume.up'
  | 'mic.volume.down'
  | 'mic.volume.set'
  | 'obs.scene.switch'
  | 'obs.scene.next'
  | 'obs.scene.previous'
  | 'obs.source.toggle'
  | 'obs.streaming.toggle'
  | 'obs.stream.start'
  | 'obs.stream.stop'
  | 'obs.recording.toggle'
  | 'obs.record.start'
  | 'obs.record.stop'
  | 'obs.replay.toggle'
  | 'obs.virtualcam.toggle'
  | 'obs.studio.toggle'
  | 'obs.mute.toggle'
  | 'obs.volume.set'
  | 'app.launch'
  | 'shell.command';

export interface ActionDefinition {
  id: string;
  type: ActionType;
  label: string;
  category: string;
  configSchema: Record<string, unknown>;
  supportsFeedback: boolean;
}

// ============================================================
// Tipos de Perfil y Layout
// ============================================================

export interface Page {
  id: string;
  name: string;
  controls: Control[];
}

export interface Profile {
  id: string;
  name: string;
  description: string;
  pages: Page[];
  createdAt: string;
  updatedAt: string;
}

export interface Layout {
  id: string;
  profileId: string;
  activePageIndex: number;
  totalPages: number;
  columns: number;
  rows: number;
}

// ============================================================
// Protocolo WebSocket
// ============================================================

// Cliente → Servidor
export type ClientMessage =
  | { type: 'button:press'; controlId: string }
  | { type: 'button:release'; controlId: string }
  | { type: 'slider:change'; controlId: string; value: number }
  | { type: 'knob:change'; controlId: string; value: number }
  | { type: 'profile:list' }
  | { type: 'profile:load'; profileId: string }
  | { type: 'profile:save'; profile: Profile }
  | { type: 'profile:delete'; profileId: string }
  | { type: 'page:switch'; pageIndex: number }
  | { type: 'layout:request' }
  | { type: 'server:info' };

// Servidor → Cliente
export type ServerMessage =
  | { type: 'state:update'; controlId: string; state: ControlState }
  | { type: 'layout:update'; layout: Layout }
  | { type: 'profiles:list'; profiles: ProfileSummary[] }
  | { type: 'profile:loaded'; profile: Profile }
  | { type: 'page:switched'; pageIndex: number }
  | { type: 'server:info'; info: ServerInfo }
  | { type: 'error'; code: string; message: string }
  | { type: 'feedback:vibrate'; controlId: string; pattern: number[] };

// ============================================================
// Tipos de Estado
// ============================================================

export interface ControlState {
  controlId: string;
  active?: boolean;
  value?: number;
  label?: string;
  iconUrl?: string;
  color?: string;
}

export interface ProfileSummary {
  id: string;
  name: string;
  description: string;
  pageCount: number;
  updatedAt: string;
}

export interface ServerInfo {
  id: string;
  name: string;
  version: string;
  platform: string;
  capabilities: string[];
  uptime: number;
}

// ============================================================
// Descubrimiento mDNS
// ============================================================

export interface DiscoveredServer {
  id: string;
  name: string;
  host: string;
  port: number;
  addresses: string[];
  version: string;
  platform: string;
  txt?: Record<string, string>;
}

// ============================================================
// Constantes
// ============================================================

export const DEFAULT_PORT = 3849;
export const MDNS_SERVICE_TYPE = '_streamdeck._tcp';
export const MDNS_SERVICE_NAME = 'stream-deck';
export const DEFAULT_COLUMNS = 5;
export const DEFAULT_ROWS = 3;
export const WS_EVENT = 'message';
