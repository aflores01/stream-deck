import OBSWebSocket from 'obs-websocket-js';
import type { ActionResult } from '../action-types.js';

type OBSAction =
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
  | 'obs.volume.set';

interface OBSConfig {
  host: string;
  port: number;
  password?: string;
}

class OBSConnector {
  private obs: OBSWebSocket;
  private connected = false;
  private config: OBSConfig | null = null;
  private replayActive = false;

  constructor() {
    this.obs = new OBSWebSocket();

    this.obs.on('ConnectionOpened', () => {
      console.log('[OBS] Connection opened');
    });

    this.obs.on('Identified', () => {
      console.log('[OBS] Identified');
      this.connected = true;
    });

    this.obs.on('ConnectionClosed', () => {
      console.log('[OBS] Disconnected');
      this.connected = false;
    });

    this.obs.on('ReplayBufferStarted' as any, () => {
      this.replayActive = true;
    });
    this.obs.on('ReplayBufferStopped' as any, () => {
      this.replayActive = false;
    });
  }

  async connect(config: OBSConfig): Promise<void> {
    if (this.connected) {
      await this.disconnect();
    }

    this.config = config;
    const url = `ws://${config.host}:${config.port}`;

    try {
      await this.obs.connect(url, config.password);
      console.log('[OBS] Connected to', url);
    } catch (err) {
      console.error('[OBS] Connection failed:', err);
      throw err;
    }
  }

  async disconnect(): Promise<void> {
    if (this.connected) {
      await this.obs.disconnect();
    }
    this.connected = false;
  }

  isConnected(): boolean {
    return this.connected;
  }

  async execute(action: OBSAction, config: Record<string, unknown>): Promise<ActionResult> {
    if (!this.connected) {
      return { success: false, error: 'OBS not connected' };
    }

    try {
      switch (action) {
        case 'obs.scene.switch':
          return await this.switchScene(config.sceneName as string);
        case 'obs.scene.next':
          return await this.stepScene(1);
        case 'obs.scene.previous':
          return await this.stepScene(-1);
        case 'obs.source.toggle':
          return await this.toggleSource(config.sourceName as string);
        case 'obs.streaming.toggle':
          return await this.toggleStreaming();
        case 'obs.stream.start':
          return await this.setStreaming(true);
        case 'obs.stream.stop':
          return await this.setStreaming(false);
        case 'obs.recording.toggle':
          return await this.toggleRecording();
        case 'obs.record.start':
          return await this.setRecording(true);
        case 'obs.record.stop':
          return await this.setRecording(false);
        case 'obs.replay.toggle':
          return await this.toggleReplayBuffer();
        case 'obs.virtualcam.toggle':
          return await this.toggleVirtualCam();
        case 'obs.studio.toggle':
          return await this.toggleStudioMode();
        case 'obs.mute.toggle':
          return await this.toggleMute(config.sourceName as string);
        case 'obs.volume.set':
          return await this.setInputVolume(
            config.sourceName as string,
            Number(config.value),
          );
        default:
          return { success: false, error: `Unknown OBS action: ${action}` };
      }
    } catch (err) {
      console.error('[OBS] Action failed:', err);
      return { success: false, error: String(err) };
    }
  }

  private async switchScene(sceneName: string): Promise<ActionResult> {
    if (!sceneName) {
      return { success: false, error: 'No scene name provided' };
    }

    try {
      await this.obs.call('SetCurrentProgramScene', { sceneName });
      return { success: true, state: { label: sceneName } };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async stepScene(direction: 1 | -1): Promise<ActionResult> {
    try {
      const scenesResponse = await this.obs.call('GetSceneList');
      const scenes = scenesResponse.scenes as Array<{ sceneName: string }>;
      if (!scenes || scenes.length === 0) {
        return { success: false, error: 'No scenes available' };
      }

      const current = await this.obs.call('GetCurrentProgramScene');
      const index = scenes.findIndex((s) => s.sceneName === current.sceneName);
      const nextIndex = (index + direction + scenes.length) % scenes.length;
      const nextScene = scenes[nextIndex].sceneName;

      await this.obs.call('SetCurrentProgramScene', { sceneName: nextScene });
      return { success: true, state: { label: nextScene } };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async toggleSource(sourceName: string): Promise<ActionResult> {
    if (!sourceName) {
      return { success: false, error: 'No source name provided' };
    }

    try {
      const sceneResponse = await this.obs.call('GetCurrentProgramScene');
      const currentScene = sceneResponse.sceneName;

      const sceneItemsResponse = await this.obs.call('GetSceneItemList', { sceneName: currentScene });
      const sceneItem = sceneItemsResponse.sceneItems.find(
        (item: any) => item.sourceName === sourceName,
      );

      if (!sceneItem || sceneItem.sceneItemId == null) {
        return { success: false, error: `Source "${sourceName}" not found in scene` };
      }

      const nextEnabled = !sceneItem.sceneItemEnabled;

      await this.obs.call('SetSceneItemEnabled', {
        sceneName: currentScene,
        sceneItemId: sceneItem.sceneItemId as number,
        sceneItemEnabled: nextEnabled,
      });

      return { success: true, state: { active: nextEnabled }, keepActive: true };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async toggleStreaming(): Promise<ActionResult> {
    const status = await this.obs.call('GetStreamStatus');
    return this.setStreaming(!status.outputActive);
  }

  private async setStreaming(active: boolean): Promise<ActionResult> {
    try {
      if (active) {
        await this.obs.call('StartStream');
      } else {
        await this.obs.call('StopStream');
      }
      return { success: true, state: { active }, keepActive: active };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async toggleRecording(): Promise<ActionResult> {
    const status = await this.obs.call('GetRecordStatus');
    return this.setRecording(!status.outputActive);
  }

  private async setRecording(active: boolean): Promise<ActionResult> {
    try {
      if (active) {
        await this.obs.call('StartRecord');
      } else {
        await this.obs.call('StopRecord');
      }
      return { success: true, state: { active }, keepActive: active };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async toggleReplayBuffer(): Promise<ActionResult> {
    try {
      if (this.replayActive) {
        await this.obs.call('StopReplayBuffer');
        this.replayActive = false;
      } else {
        await this.obs.call('StartReplayBuffer');
        this.replayActive = true;
      }
      return { success: true, state: { active: this.replayActive }, keepActive: this.replayActive };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async toggleVirtualCam(): Promise<ActionResult> {
    try {
      const status = await this.obs.call('GetVirtualCamStatus');
      const active = !status.outputActive;
      if (active) {
        await this.obs.call('StartVirtualCam');
      } else {
        await this.obs.call('StopVirtualCam');
      }
      return { success: true, state: { active }, keepActive: active };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async toggleStudioMode(): Promise<ActionResult> {
    try {
      const status = await this.obs.call('GetStudioModeEnabled');
      const enabled = !status.studioModeEnabled;
      await this.obs.call('SetStudioModeEnabled', { studioModeEnabled: enabled });
      return { success: true, state: { active: enabled }, keepActive: enabled };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async toggleMute(sourceName: string): Promise<ActionResult> {
    if (!sourceName) {
      return { success: false, error: 'No source name provided' };
    }

    try {
      const muteResponse = await this.obs.call('GetInputMute', { inputName: sourceName });
      const muted = !muteResponse.inputMuted;

      await this.obs.call('SetInputMute', {
        inputName: sourceName,
        inputMuted: muted,
      });

      return {
        success: true,
        state: { active: muted, color: muted ? '#ef4444' : undefined },
        keepActive: true,
      };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async setInputVolume(sourceName: string, value: number): Promise<ActionResult> {
    if (!sourceName || Number.isNaN(value)) {
      return { success: false, error: 'sourceName and value are required' };
    }

    try {
      const clamped = Math.max(0, Math.min(100, value));
      await this.obs.call('SetInputVolume', {
        inputName: sourceName,
        inputVolumeMul: undefined,
        inputVolumeDb: undefined,
        inputVolumePercent: clamped,
      } as any);
      return { success: true, state: { value: clamped } };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  async getScenes(): Promise<string[]> {
    if (!this.connected) return [];

    try {
      const response = await this.obs.call('GetSceneList');
      return (response.scenes as Array<{ sceneName: string }>).map((scene) => scene.sceneName);
    } catch (err) {
      console.error('[OBS] Failed to get scenes:', err);
      return [];
    }
  }

  async getInputs(): Promise<string[]> {
    if (!this.connected) return [];

    try {
      const response = await this.obs.call('GetInputList');
      return (response.inputs as Array<{ inputName: string }>).map((input) => input.inputName);
    } catch (err) {
      console.error('[OBS] Failed to get inputs:', err);
      return [];
    }
  }

  // ---- State queries used for persistent key feedback ----

  async getStreamingActive(): Promise<boolean | null> {
    if (!this.connected) return null;
    try {
      const status = await this.obs.call('GetStreamStatus');
      return status.outputActive;
    } catch {
      return null;
    }
  }

  async getRecordingActive(): Promise<boolean | null> {
    if (!this.connected) return null;
    try {
      const status = await this.obs.call('GetRecordStatus');
      return status.outputActive;
    } catch {
      return null;
    }
  }

  async getInputMuted(sourceName: string): Promise<boolean | null> {
    if (!this.connected) return null;
    try {
      const response = await this.obs.call('GetInputMute', { inputName: sourceName });
      return response.inputMuted;
    } catch {
      return null;
    }
  }

  async getSceneItemEnabled(sourceName: string): Promise<boolean | null> {
    if (!this.connected) return null;
    try {
      const scene = await this.obs.call('GetCurrentProgramScene');
      const items = await this.obs.call('GetSceneItemList', { sceneName: scene.sceneName });
      const item = items.sceneItems.find((i: any) => i.sourceName === sourceName);
      return item ? Boolean(item.sceneItemEnabled) : null;
    } catch {
      return null;
    }
  }
}

export const obsConnector = new OBSConnector();
