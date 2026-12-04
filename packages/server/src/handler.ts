import type { WebSocket } from 'ws';
import type {
  ClientMessage,
  ServerMessage,
  ServerInfo,
  Layout,
  Profile,
  ProfileSummary,
} from '@stream-deck/shared';
import { DEFAULT_COLUMNS, DEFAULT_ROWS } from '@stream-deck/shared';
import { connectionManager } from './websocket.js';
import { actionExecutor } from './actions.js';
import type { ServerConfig } from './config.js';
import { getPlatformInfo } from './config.js';
import { profileManager } from './profiles.js';

const startTime = Date.now();

function handleClientMessage(message: ClientMessage, ws: WebSocket): void {
  console.log('[Handler] Received:', message.type);

  switch (message.type) {
    case 'button:press':
      handleButtonPress(message.controlId, ws);
      break;

    case 'button:release':
      handleButtonRelease(message.controlId);
      break;

    case 'slider:change':
      handleSliderChange(message.controlId, message.value, ws);
      break;

    case 'knob:change':
      handleKnobChange(message.controlId, message.value, ws);
      break;

    case 'profile:list':
      handleProfileList(ws);
      break;

    case 'profile:load':
      handleProfileLoad(message.profileId, ws);
      break;

    case 'profile:save':
      handleProfileSave(message.profile, ws);
      break;

    case 'profile:delete':
      handleProfileDelete(message.profileId, ws);
      break;

    case 'page:switch':
      handlePageSwitch(message.pageIndex, ws);
      break;

    case 'layout:request':
      handleLayoutRequest(ws);
      break;

    case 'server:info':
      handleServerInfo(ws);
      break;

    default:
      sendError(ws, 'UNKNOWN_MESSAGE', `Unknown message type: ${(message as any).type}`);
  }
}

function handleButtonPress(controlId: string, ws: WebSocket): void {
  const action = actionExecutor.getActionForControl(controlId);
  if (!action) {
    sendError(ws, 'NO_ACTION', `No action configured for control: ${controlId}`);
    return;
  }

  // Light the key immediately (optimistic) so it feels like a physical button.
  connectionManager.broadcastStateUpdate(controlId, { controlId, active: true });

  actionExecutor.execute(action.type, action.config)
    .catch((err) => {
      console.error('[Handler] Action execution error:', err);
      return { success: false as const, error: String(err) };
    })
    .then((result) => {
      if (!result.success) {
        persistentControls.delete(controlId);
        connectionManager.broadcastStateUpdate(controlId, { controlId, active: false });
        sendError(ws, 'ACTION_FAILED', result.error || 'Action execution failed');
        return;
      }

      // Toggle actions keep their lit state until the next press.
      if (result.keepActive) {
        persistentControls.add(controlId);
      } else {
        persistentControls.delete(controlId);
      }

      if (result.state) {
        connectionManager.broadcastStateUpdate(controlId, {
          controlId,
          ...result.state,
        });
      }
    });
}

function handleButtonRelease(controlId: string): void {
  // Toggle-type keys (mic mute, streaming, recording...) keep their state.
  if (persistentControls.has(controlId)) {
    return;
  }

  // Momentary keys: return to the resting state on release.
  // (The client sends this ~100ms after press, so quick taps still flash.)
  connectionManager.broadcastStateUpdate(controlId, { controlId, active: false });
}

function handleSliderChange(controlId: string, value: number, ws: WebSocket): void {
  const action = actionExecutor.getActionForControl(controlId);
  if (action) {
    actionExecutor.execute(action.type, { ...action.config, value })
      .catch((err) => console.error('[Handler] Slider action error:', err));
  }
  // Broadcast state update to all clients
  connectionManager.broadcastStateUpdate(controlId, { controlId, value });
}

function handleKnobChange(controlId: string, value: number, ws: WebSocket): void {
  const action = actionExecutor.getActionForControl(controlId);
  if (action) {
    actionExecutor.execute(action.type, { ...action.config, value })
      .catch((err) => console.error('[Handler] Knob action error:', err));
  }
  connectionManager.broadcastStateUpdate(controlId, { controlId, value });
}

function handleProfileList(ws: WebSocket): void {
  const profiles = profileManager.listProfiles();
  const summaries: ProfileSummary[] = profiles.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    pageCount: p.pages.length,
    updatedAt: p.updatedAt,
  }));
  connectionManager.send(ws, { type: 'profiles:list', profiles: summaries });
}

function handleProfileLoad(profileId: string, ws: WebSocket): void {
  const profile = profileManager.loadProfile(profileId);
  if (profile) {
    // Register actions for all controls in the profile
    for (const page of profile.pages) {
      for (const control of page.controls) {
        actionExecutor.registerControl(control.id, control.actionId, control.actionConfig);
      }
    }
    connectionManager.broadcast({ type: 'profile:loaded', profile });
    // Also send layout update
    sendLayoutUpdate(ws);
  } else {
    sendError(ws, 'PROFILE_NOT_FOUND', `Profile not found: ${profileId}`);
  }
}

function handleProfileSave(profile: Profile, ws: WebSocket): void {
  try {
    profileManager.saveProfile(profile);
    handleProfileList(ws);
  } catch (err) {
    sendError(ws, 'SAVE_ERROR', String(err));
  }
}

function handleProfileDelete(profileId: string, ws: WebSocket): void {
  try {
    profileManager.deleteProfile(profileId);
    handleProfileList(ws);
  } catch (err) {
    sendError(ws, 'DELETE_ERROR', String(err));
  }
}

function handlePageSwitch(pageIndex: number, ws: WebSocket): void {
  connectionManager.broadcast({ type: 'page:switched', pageIndex });
}

function handleLayoutRequest(ws: WebSocket): void {
  sendLayoutUpdate(ws);
}

function handleServerInfo(ws: WebSocket): void {
  const platform = getPlatformInfo();
  const info: ServerInfo = {
    id: serverConfig.instanceId,
    name: serverConfig.instanceName,
    version: '0.1.0',
    platform: `${platform.platform}-${platform.arch}`,
    capabilities: actionExecutor.getCapabilities(),
    uptime: Math.floor((Date.now() - startTime) / 1000),
  };
  connectionManager.send(ws, { type: 'server:info', info });
}

function sendLayoutUpdate(ws: WebSocket): void {
  const currentProfile = profileManager.getActiveProfile();
  if (!currentProfile) {
    sendError(ws, 'NO_PROFILE', 'No active profile');
    return;
  }

  // Register actions for all controls in the active profile
  for (const page of currentProfile.pages) {
    for (const control of page.controls) {
      actionExecutor.registerControl(control.id, control.actionId, control.actionConfig);
    }
  }

  // Send the active profile
  connectionManager.send(ws, { type: 'profile:loaded', profile: currentProfile });

  const layout: Layout = {
    id: `layout-${currentProfile.id}`,
    profileId: currentProfile.id,
    activePageIndex: 0,
    totalPages: currentProfile.pages.length,
    columns: DEFAULT_COLUMNS,
    rows: DEFAULT_ROWS,
  };
  connectionManager.send(ws, { type: 'layout:update', layout });

  // Restore persistent key states (mic mute, OBS streaming/recording...)
  void pushInitialStates(ws);
}

async function pushInitialStates(ws: WebSocket): Promise<void> {
  const profile = profileManager.getActiveProfile();
  if (!profile) return;

  for (const page of profile.pages) {
    for (const control of page.controls) {
      const state = await actionExecutor.getInitialState(control.actionId, control.actionConfig);
      if (state) {
        connectionManager.send(ws, {
          type: 'state:update',
          controlId: control.id,
          state: { controlId: control.id, ...state },
        });
      }
    }
  }
}

function sendError(ws: WebSocket, code: string, message: string): void {
  connectionManager.send(ws, { type: 'error', code, message });
}

let serverConfig: ServerConfig;
const persistentControls = new Set<string>();

export function initHandler(config: ServerConfig): void {
  serverConfig = config;
  connectionManager.setHandler(handleClientMessage);
}
