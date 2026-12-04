import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { platform } from 'node:os';

const execAsync = promisify(exec);

interface MicState {
  muted: boolean;
  volume: number; // 0..100
}

const DEFAULT_SOURCE = '@DEFAULT_SOURCE@';

async function hasPactl(): Promise<boolean> {
  try {
    await execAsync('command -v pactl');
    return true;
  } catch {
    return false;
  }
}

async function hasAmixer(): Promise<boolean> {
  try {
    await execAsync('command -v amixer');
    return true;
  } catch {
    return false;
  }
}

function parsePactlVolume(stdout: string): number | null {
  // "Volume: mono: 65536 / 100% / 0.00 dB"
  const match = stdout.match(/(\d+)%/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * System microphone control.
 * Uses PulseAudio/PipeWire (pactl) when available, falls back to ALSA (amixer).
 */
export const audioConnector = {
  async isAvailable(): Promise<boolean> {
    const os = platform();
    if (os === 'linux') return (await hasPactl()) || (await hasAmixer());
    if (os === 'darwin') return true;
    return false;
  },

  async getState(): Promise<MicState | null> {
    const os = platform();

    if (os === 'linux') {
      if (await hasPactl()) {
        try {
          const [{ stdout: muteOut }, { stdout: volOut }] = await Promise.all([
            execAsync(`pactl get-source-mute ${DEFAULT_SOURCE}`),
            execAsync(`pactl get-source-volume ${DEFAULT_SOURCE}`),
          ]);
          const muted = /Mute:\s*yes/i.test(muteOut);
          const volume = parsePactlVolume(volOut) ?? 0;
          return { muted, volume };
        } catch {
          /* fall through to amixer */
        }
      }

      if (await hasAmixer()) {
        try {
          const { stdout } = await execAsync('amixer -c 1 get Capture 2>/dev/null || amixer -c 0 get Capture');
          const muted = /\[off\]/.test(stdout);
          const match = stdout.match(/\[(\d+)%\]/);
          return { muted, volume: match ? parseInt(match[1], 10) : 0 };
        } catch {
          return null;
        }
      }
      return null;
    }

    if (os === 'darwin') {
      try {
        const { stdout } = await execAsync(
          'osascript -e "input volume of (get volume settings)"',
        );
        return { muted: false, volume: parseInt(stdout.trim(), 10) || 0 };
      } catch {
        return null;
      }
    }

    return null;
  },

  async toggleMute(): Promise<boolean | null> {
    const os = platform();

    try {
      if (os === 'linux' && (await hasPactl())) {
        await execAsync(`pactl set-source-mute ${DEFAULT_SOURCE} toggle`);
        return (await this.getState())?.muted ?? null;
      }
      if (os === 'linux' && (await hasAmixer())) {
        await execAsync('amixer -c 1 set Capture toggle 2>/dev/null || amixer -c 0 set Capture toggle');
        return (await this.getState())?.muted ?? null;
      }
      if (os === 'darwin') {
        // Toggle between muted and a sane default is not exposed directly by osascript;
        // use a shell-level toggle via input volume 0 / restore. Keep simple: set 0 or 75.
        const state = await this.getState();
        const next = state && state.volume > 0 ? 0 : 75;
        await execAsync(`osascript -e "set volume input volume ${next}"`);
        return next === 0;
      }
      return null;
    } catch (err) {
      console.error('[Audio] Toggle mic mute failed:', err);
      return null;
    }
  },

  async adjustVolume(direction: 'up' | 'down'): Promise<number | null> {
    const os = platform();
    const step = '5%';

    try {
      if (os === 'linux' && (await hasPactl())) {
        await execAsync(`pactl set-source-volume ${DEFAULT_SOURCE} ${direction === 'up' ? '+' : '-'}${step}`);
        return (await this.getState())?.volume ?? null;
      }
      if (os === 'linux' && (await hasAmixer())) {
        await execAsync(`amixer -c 1 set Capture ${step}${direction === 'up' ? '+' : '-'} 2>/dev/null || amixer -c 0 set Capture ${step}${direction === 'up' ? '+' : '-'}`);
        return (await this.getState())?.volume ?? null;
      }
      if (os === 'darwin') {
        const state = await this.getState();
        const current = state?.volume ?? 50;
        const next = Math.max(0, Math.min(100, current + (direction === 'up' ? 5 : -5)));
        await execAsync(`osascript -e "set volume input volume ${next}"`);
        return next;
      }
      return null;
    } catch (err) {
      console.error('[Audio] Adjust mic volume failed:', err);
      return null;
    }
  },

  async setVolume(value: number): Promise<number | null> {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    const os = platform();

    try {
      if (os === 'linux' && (await hasPactl())) {
        await execAsync(`pactl set-source-volume ${DEFAULT_SOURCE} ${clamped}%`);
        return clamped;
      }
      if (os === 'linux' && (await hasAmixer())) {
        await execAsync(`amixer -c 1 set Capture ${clamped}% 2>/dev/null || amixer -c 0 set Capture ${clamped}%`);
        return clamped;
      }
      if (os === 'darwin') {
        await execAsync(`osascript -e "set volume input volume ${clamped}"`);
        return clamped;
      }
      return null;
    } catch (err) {
      console.error('[Audio] Set mic volume failed:', err);
      return null;
    }
  },
};
