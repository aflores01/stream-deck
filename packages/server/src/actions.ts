import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { platform } from 'node:os';
import { obsConnector } from './connectors/obs.js';
import { audioConnector } from './connectors/audio.js';
import { windowsConnector } from './connectors/windows.js';
import type { ActionResult, ActionState } from './action-types.js';

const execAsync = promisify(exec);

interface ActionBinding {
  controlId: string;
  type: string;
  config: Record<string, unknown>;
}

class ActionExecutor {
  private controlActions = new Map<string, ActionBinding>();

  registerControl(controlId: string, type: string, config: Record<string, unknown>): void {
    this.controlActions.set(controlId, { controlId, type, config });
  }

  unregisterControl(controlId: string): void {
    this.controlActions.delete(controlId);
  }

  getActionForControl(controlId: string): ActionBinding | undefined {
    return this.controlActions.get(controlId);
  }

  async execute(type: string, config: Record<string, unknown>): Promise<ActionResult> {
    try {
      switch (type) {
        case 'keyboard.shortcut':
        case 'keyboard.hotkey':
          return await this.executeKeyboard(config);
        case 'keyboard.macro':
          return await this.executeMacro(config);
        case 'multimedia.play':
        case 'multimedia.pause':
        case 'multimedia.next':
        case 'multimedia.previous':
        case 'multimedia.mute':
          return await this.executeMultimedia(type, config);
        case 'multimedia.volume.up':
        case 'multimedia.volume.down':
        case 'multimedia.volume.set':
          return await this.executeVolume(type, config);
        case 'mic.mute':
        case 'mic.volume.up':
        case 'mic.volume.down':
        case 'mic.volume.set':
          return await this.executeMic(type, config);
        case 'app.launch':
          return await this.executeAppLaunch(config);
        case 'shell.command':
          return await this.executeShellCommand(config);
        case 'obs.scene.switch':
        case 'obs.scene.next':
        case 'obs.scene.previous':
        case 'obs.source.toggle':
        case 'obs.streaming.toggle':
        case 'obs.stream.start':
        case 'obs.stream.stop':
        case 'obs.recording.toggle':
        case 'obs.record.start':
        case 'obs.record.stop':
        case 'obs.replay.toggle':
        case 'obs.virtualcam.toggle':
        case 'obs.studio.toggle':
        case 'obs.mute.toggle':
        case 'obs.volume.set':
          return await this.executeOBS(type, config);
        default:
          return { success: false, error: `Unknown action type: ${type}` };
      }
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  private async executeKeyboard(config: Record<string, unknown>): Promise<ActionResult> {
    const keys = config.keys as string[];
    const osPlatform = platform();

    if (!keys || keys.length === 0) {
      return { success: false, error: 'No keys specified' };
    }

    // Restrict to safe key tokens; these come from the profile but never trust input.
    const clean = keys
      .map((k) => String(k).trim())
      .filter((k) => /^[A-Za-z0-9_+\-]+$/.test(k));

    if (clean.length === 0) {
      return { success: false, error: 'No valid keys specified' };
    }

    try {
      if (osPlatform === 'linux') {
        await execAsync(`xdotool key --clearmodifiers ${clean.join('+')}`);
        return { success: true };
      }

      if (osPlatform === 'darwin') {
        await execAsync(this.buildMacKeyScript(clean));
        return { success: true };
      }

      if (osPlatform === 'win32') {
        return await windowsConnector.sendKeys(clean);
      }

      return { success: false, error: `Unsupported platform: ${osPlatform}` };
    } catch (err) {
      return { success: false, error: `Keyboard action failed: ${err}` };
    }
  }

  private buildMacKeyScript(keys: string[]): string {
    const modMap: Record<string, string> = {
      ctrl: 'control',
      control: 'control',
      alt: 'option',
      option: 'option',
      shift: 'shift',
      super: 'command',
      cmd: 'command',
      command: 'command',
      meta: 'command',
    };

    const mods = keys
      .filter((k) => modMap[k.toLowerCase()])
      .map((k) => `${modMap[k.toLowerCase()]} down`);

    const main = keys.filter((k) => !modMap[k.toLowerCase()]).pop() || '';
    const using = mods.length ? ` using {${mods.join(', ')}}` : '';

    const keyCodes: Record<string, number> = {
      return: 36, enter: 36, tab: 48, escape: 53, esc: 53, space: 49,
      backspace: 51, delete: 51,
      up: 126, arrowup: 126, down: 125, arrowdown: 125,
      left: 123, arrowleft: 123, right: 124, arrowright: 124,
      home: 115, end: 119, pageup: 116, pagedown: 121,
      f1: 122, f2: 120, f3: 99, f4: 118, f5: 96, f6: 97,
      f7: 98, f8: 100, f9: 101, f10: 109, f11: 103, f12: 111,
    };

    const lower = main.toLowerCase();
    if (keyCodes[lower] !== undefined) {
      return `osascript -e 'tell application "System Events" to key code ${keyCodes[lower]}${using}'`;
    }

    const char = main.replace(/["\\]/g, '');
    return `osascript -e 'tell application "System Events" to keystroke "${char}"${using}'`;
  }

  private async executeMacro(config: Record<string, unknown>): Promise<ActionResult> {
    const sequence = config.sequence as Array<{ keys: string[]; delay?: number }>;
    if (!sequence || sequence.length === 0) {
      return { success: false, error: 'No macro sequence defined' };
    }

    try {
      for (const step of sequence) {
        await this.executeKeyboard({ keys: step.keys });
        if (step.delay) {
          await new Promise(resolve => setTimeout(resolve, step.delay));
        }
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: `Macro execution failed: ${err}` };
    }
  }

  private async executeMultimedia(action: string, config: Record<string, unknown>): Promise<ActionResult> {
    const osPlatform = platform();

    try {
      if (osPlatform === 'win32') {
        if (action === 'multimedia.mute') {
          const state = await windowsConnector.toggleMute(0);
          if (!state) return { success: false, error: 'No se pudo silenciar la salida' };
          return {
            success: true,
            state: { active: state.muted, color: state.muted ? '#ef4444' : undefined },
            keepActive: true,
          };
        }

        const mediaMap: Record<string, 'playpause' | 'next' | 'previous'> = {
          'multimedia.play': 'playpause',
          'multimedia.pause': 'playpause',
          'multimedia.next': 'next',
          'multimedia.previous': 'previous',
        };
        const key = mediaMap[action];
        if (key) {
          const ok = await windowsConnector.mediaKey(key);
          return ok ? { success: true } : { success: false, error: 'Windows media key failed' };
        }
      }

      if (osPlatform === 'linux') {
        const cmdMap: Record<string, string> = {
          'multimedia.play': 'playerctl play || dbus-send --print-reply --dest=org.mpris.MediaPlayer2.spotify /org/mpris/MediaPlayer2 org.mpris.MediaPlayer2.Player.PlayPause',
          'multimedia.pause': 'playerctl pause || dbus-send --print-reply --dest=org.mpris.MediaPlayer2.spotify /org/mpris/MediaPlayer2 org.mpris.MediaPlayer2.Player.PlayPause',
          'multimedia.next': 'playerctl next || dbus-send --print-reply --dest=org.mpris.MediaPlayer2.spotify /org/mpris/MediaPlayer2 org.mpris.MediaPlayer2.Player.Next',
          'multimedia.previous': 'playerctl previous || dbus-send --print-reply --dest=org.mpris.MediaPlayer2.spotify /org/mpris/MediaPlayer2 org.mpris.MediaPlayer2.Player.Previous',
          'multimedia.mute': 'amixer -c 1 set Master toggle || amixer -c 0 set Master toggle',
        };
        const cmd = cmdMap[action];
        if (cmd) {
          await execAsync(cmd);
          return { success: true };
        }
      } else if (osPlatform === 'darwin') {
        const cmdMap: Record<string, string> = {
          'multimedia.play': 'osascript -e \'tell application "System Events" to key code 49\'',
          'multimedia.pause': 'osascript -e \'tell application "System Events" to key code 49\'',
          'multimedia.next': 'osascript -e \'tell application "System Events" to key code 124 using {command down, option down}\'',
          'multimedia.previous': 'osascript -e \'tell application "System Events" to key code 123 using {command down, option down}\'',
        };
        const cmd = cmdMap[action];
        if (cmd) {
          await execAsync(cmd);
          return { success: true };
        }
      } else if (osPlatform === 'win32') {
        console.log(`[Multimedia] Would execute on Windows: ${action}`);
        return { success: true };
      }
      return { success: false, error: `Unsupported platform for multimedia: ${osPlatform}` };
    } catch (err) {
      return { success: false, error: `Multimedia action failed: ${err}` };
    }
  }

  private async executeVolume(action: string, config: Record<string, unknown>): Promise<ActionResult> {
    const osPlatform = platform();

    try {
      if (osPlatform === 'win32') {
        if (action === 'multimedia.volume.up' || action === 'multimedia.volume.down') {
          const volume = await windowsConnector.adjustVolume(0, action === 'multimedia.volume.up' ? 'up' : 'down');
          if (volume === null) return { success: false, error: 'No se pudo ajustar el volumen' };
          return { success: true, state: { value: volume } };
        }
        if (action === 'multimedia.volume.set') {
          const volume = await windowsConnector.setVolume(0, Number(config.value));
          if (volume === null) return { success: false, error: 'No se pudo establecer el volumen' };
          return { success: true, state: { value: volume } };
        }
      }

      if (osPlatform === 'linux') {
        if (action === 'multimedia.volume.up') {
          await execAsync('amixer -c 1 set Master 5%+ || amixer -c 0 set Master 5%+');
        } else if (action === 'multimedia.volume.down') {
          await execAsync('amixer -c 1 set Master 5%- || amixer -c 0 set Master 5%-');
        } else if (action === 'multimedia.volume.set') {
          const value = config.value as number;
          await execAsync(`amixer -c 1 set Master ${value}% || amixer -c 0 set Master ${value}%`);
        }
        return { success: true };
      } else if (osPlatform === 'darwin') {
        if (action === 'multimedia.volume.up') {
          await execAsync('osascript -e "set volume output volume (output volume of (get volume settings) + 5)"');
        } else if (action === 'multimedia.volume.down') {
          await execAsync('osascript -e "set volume output volume (output volume of (get volume settings) - 5)"');
        } else if (action === 'multimedia.volume.set') {
          const value = config.value as number;
          await execAsync(`osascript -e "set volume output volume ${value}"`);
        }
        return { success: true };
      } else if (osPlatform === 'win32') {
        console.log(`[Volume] Would execute on Windows: ${action}`);
        return { success: true };
      }
      return { success: false, error: `Unsupported platform for volume: ${osPlatform}` };
    } catch (err) {
      return { success: false, error: `Volume action failed: ${err}` };
    }
  }

  private async executeMic(action: string, config: Record<string, unknown>): Promise<ActionResult> {
    const osPlatform = platform();

    try {
      if (osPlatform === 'win32') {
        if (action === 'mic.mute') {
          const state = await windowsConnector.toggleMute(1);
          if (!state) return { success: false, error: 'No se pudo controlar el micrófono' };
          return {
            success: true,
            state: { active: state.muted, color: state.muted ? '#ef4444' : undefined },
            keepActive: true,
          };
        }
        if (action === 'mic.volume.up' || action === 'mic.volume.down') {
          const volume = await windowsConnector.adjustVolume(1, action === 'mic.volume.up' ? 'up' : 'down');
          if (volume === null) return { success: false, error: 'No se pudo ajustar el micrófono' };
          return { success: true, state: { value: volume } };
        }
        if (action === 'mic.volume.set') {
          const volume = await windowsConnector.setVolume(1, Number(config.value));
          if (volume === null) return { success: false, error: 'No se pudo establecer el volumen del micrófono' };
          return { success: true, state: { value: volume } };
        }
      }

      if (action === 'mic.mute') {
        const muted = await audioConnector.toggleMute();
        if (muted === null) {
          return { success: false, error: 'No se pudo controlar el micrófono' };
        }
        return {
          success: true,
          state: { active: muted, color: muted ? '#ef4444' : undefined },
          keepActive: true,
        };
      }

      if (action === 'mic.volume.up' || action === 'mic.volume.down') {
        const volume = await audioConnector.adjustVolume(action === 'mic.volume.up' ? 'up' : 'down');
        if (volume === null) {
          return { success: false, error: 'No se pudo ajustar el volumen del micrófono' };
        }
        return { success: true, state: { value: volume } };
      }

      if (action === 'mic.volume.set') {
        const value = Number(config.value);
        const volume = await audioConnector.setVolume(value);
        if (volume === null) {
          return { success: false, error: 'No se pudo establecer el volumen del micrófono' };
        }
        return { success: true, state: { value: volume } };
      }

      return { success: false, error: `Unknown mic action: ${action}` };
    } catch (err) {
      return { success: false, error: `Mic action failed: ${err}` };
    }
  }

  private async executeAppLaunch(config: Record<string, unknown>): Promise<ActionResult> {
    const appPath = config.appPath as string;
    const args = config.args as string[] || [];

    if (!appPath) {
      return { success: false, error: 'No app path specified' };
    }

    try {
      const argsString = args.join(' ');
      const osPlatform = platform();

      if (osPlatform === 'linux') {
        await execAsync(`nohup ${appPath} ${argsString} > /dev/null 2>&1 &`);
      } else if (osPlatform === 'darwin') {
        await execAsync(`open -a "${appPath}" ${argsString}`);
      } else if (osPlatform === 'win32') {
        await execAsync(`start "" "${appPath}" ${argsString}`);
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: `App launch failed: ${err}` };
    }
  }

  private async executeShellCommand(config: Record<string, unknown>): Promise<ActionResult> {
    const command = config.command as string;
    if (!command) {
      return { success: false, error: 'No command specified' };
    }

    try {
      await execAsync(command, { timeout: 10000 });
      return { success: true };
    } catch (err) {
      return { success: false, error: `Shell command failed: ${err}` };
    }
  }

  private async executeOBS(action: string, config: Record<string, unknown>): Promise<ActionResult> {
    try {
      const result = await obsConnector.execute(action as any, config);
      return result;
    } catch (err) {
      return { success: false, error: `OBS action failed: ${err}` };
    }
  }

  /**
   * Returns the current state for actions that have a persistent on/off state
   * (mic mute, streaming, recording, OBS input mute...). Used to restore key
   * lighting when a client connects or the profile loads.
   */
  async getInitialState(type: string, config: Record<string, unknown>): Promise<ActionState | null> {
    const osPlatform = platform();

    try {
      switch (type) {
        case 'mic.mute': {
          if (osPlatform === 'win32') {
            const winState = await windowsConnector.getAudioState(1);
            if (!winState) return null;
            return { active: winState.muted, color: winState.muted ? '#ef4444' : undefined };
          }
          const state = await audioConnector.getState();
          if (!state) return null;
          return { active: state.muted, color: state.muted ? '#ef4444' : undefined };
        }
        case 'mic.volume.up':
        case 'mic.volume.down':
        case 'mic.volume.set': {
          if (osPlatform === 'win32') {
            const winState = await windowsConnector.getAudioState(1);
            return winState ? { value: winState.volume } : null;
          }
          const state = await audioConnector.getState();
          return state ? { value: state.volume } : null;
        }
        case 'multimedia.mute': {
          if (osPlatform === 'win32') {
            const winState = await windowsConnector.getAudioState(0);
            if (!winState) return null;
            return { active: winState.muted, color: winState.muted ? '#ef4444' : undefined };
          }
          return null;
        }
        case 'multimedia.volume.set': {
          if (osPlatform === 'win32') {
            const winState = await windowsConnector.getAudioState(0);
            return winState ? { value: winState.volume } : null;
          }
          return null;
        }
        case 'obs.streaming.toggle':
        case 'obs.stream.start':
        case 'obs.stream.stop': {
          const active = await obsConnector.getStreamingActive();
          if (active === null) return null;
          return { active, color: active ? '#ef4444' : undefined };
        }
        case 'obs.recording.toggle':
        case 'obs.record.start':
        case 'obs.record.stop': {
          const active = await obsConnector.getRecordingActive();
          if (active === null) return null;
          return { active, color: active ? '#ef4444' : undefined };
        }
        case 'obs.mute.toggle': {
          const muted = await obsConnector.getInputMuted(config.sourceName as string);
          if (muted === null) return null;
          return { active: muted, color: muted ? '#ef4444' : undefined };
        }
        case 'obs.source.toggle': {
          const enabled = await obsConnector.getSceneItemEnabled(config.sourceName as string);
          return enabled === null ? null : { active: enabled };
        }
        default:
          return null;
      }
    } catch {
      return null;
    }
  }

  getCapabilities(): string[] {
    const osPlatform = platform();
    const caps: string[] = [];

    // Keyboard works on all platforms (with appropriate tools)
    caps.push('keyboard');

    // Multimedia capabilities
    if (osPlatform === 'linux') {
      caps.push('multimedia', 'volume', 'mic');
    } else if (osPlatform === 'darwin') {
      caps.push('multimedia', 'volume', 'mic');
    } else if (osPlatform === 'win32') {
      caps.push('multimedia', 'volume', 'mic');
    }

    // App launching works on all platforms
    caps.push('app-launch');
    caps.push('shell');

    // OBS integration
    if (obsConnector.isConnected()) {
      caps.push('obs');
    }

    return caps;
  }
}

export const actionExecutor = new ActionExecutor();
