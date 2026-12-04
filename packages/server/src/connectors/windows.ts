import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

interface AudioStatus {
  muted: boolean;
  volume: number; // 0..100
}

// 0 = render (output), 1 = capture (microphone)
type AudioFlow = 0 | 1;

const CORE_AUDIO_CS = String.raw`
using System;
using System.Runtime.InteropServices;

public class StreamDeckAudio {
  [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
  private class MMDeviceEnumeratorComObject { }

  [ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  private interface IMMDeviceEnumerator {
    [PreserveSig] int EnumAudioEndpoints(int dataFlow, int stateMask, out IntPtr devices);
    [PreserveSig] int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice device);
  }

  [ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  private interface IMMDevice {
    [PreserveSig] int Activate([MarshalAs(UnmanagedType.LPStruct)] Guid iid, int clsCtx, IntPtr activationParams, [MarshalAs(UnmanagedType.IUnknown)] out object iface);
  }

  [Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  private interface IAudioEndpointVolume {
    [PreserveSig] int NotImpl1();
    [PreserveSig] int NotImpl2();
    [PreserveSig] int GetChannelCount(out int channelCount);
    [PreserveSig] int SetMasterVolumeLevel(float levelDb, Guid context);
    [PreserveSig] int SetMasterVolumeLevelScalar(float level, Guid context);
    [PreserveSig] int GetMasterVolumeLevel(out float levelDb);
    [PreserveSig] int GetMasterVolumeLevelScalar(out float level);
    [PreserveSig] int SetChannelVolumeLevel(uint channel, float levelDb, Guid context);
    [PreserveSig] int SetChannelVolumeLevelScalar(uint channel, float level, Guid context);
    [PreserveSig] int GetChannelVolumeLevel(uint channel, out float levelDb);
    [PreserveSig] int GetChannelVolumeLevelScalar(uint channel, out float level);
    [PreserveSig] int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, Guid context);
    [PreserveSig] int GetMute(out bool mute);
  }

  private static IAudioEndpointVolume GetVolume(int flow) {
    var enumerator = (IMMDeviceEnumerator)new MMDeviceEnumeratorComObject();
    IMMDevice device;
    int hr = enumerator.GetDefaultAudioEndpoint(flow, 1, out device); // 1 = eMultimedia
    if (hr != 0) throw new COMException("GetDefaultAudioEndpoint failed", hr);

    var iid = typeof(IAudioEndpointVolume).GUID;
    object iface;
    hr = device.Activate(iid, 23, IntPtr.Zero, out iface); // CLSCTX_ALL
    if (hr != 0) throw new COMException("Activate failed", hr);
    return (IAudioEndpointVolume)iface;
  }

  public static string GetState(int flow) {
    var volume = GetVolume(flow);
    bool muted;
    volume.GetMute(out muted);
    float level;
    volume.GetMasterVolumeLevelScalar(out level);
    return (muted ? "1" : "0") + ";" + (int)Math.Round(level * 100);
  }

  public static void SetMute(int flow, bool muted) {
    var volume = GetVolume(flow);
    volume.SetMute(muted, Guid.Empty);
  }

  public static void ToggleMute(int flow) {
    var volume = GetVolume(flow);
    bool muted;
    volume.GetMute(out muted);
    volume.SetMute(!muted, Guid.Empty);
  }

  public static void SetVolume(int flow, float scalar) {
    var volume = GetVolume(flow);
    if (scalar < 0) scalar = 0;
    if (scalar > 1) scalar = 1;
    volume.SetMasterVolumeLevelScalar(scalar, Guid.Empty);
  }

  public static int GetVolumePercent(int flow) {
    var volume = GetVolume(flow);
    float level;
    volume.GetMasterVolumeLevelScalar(out level);
    return (int)Math.Round(level * 100);
  }
}
`;

const KEYBD_CS = String.raw`
using System;
using System.Runtime.InteropServices;

public class StreamDeckKeys {
  [DllImport("user32.dll")]
  public static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);

  public static void Press(byte vk) {
    keybd_event(vk, 0, 0, UIntPtr.Zero);
    keybd_event(vk, 0, 2, UIntPtr.Zero);
  }
}
`;

function encodeScript(script: string): string {
  return Buffer.from(script, 'utf16le').toString('base64');
}

async function runPowerShell(script: string): Promise<string> {
  const encoded = encodeScript(script);
  const args = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded];

  try {
    const { stdout } = await execFileAsync('powershell.exe', args, { timeout: 8000 });
    return stdout.trim();
  } catch (err) {
    // PowerShell Core fallback for systems without Windows PowerShell
    try {
      const { stdout } = await execFileAsync('pwsh', args, { timeout: 8000 });
      return stdout.trim();
    } catch {
      throw err;
    }
  }
}

async function audioScript(body: string): Promise<string> {
  const script = `$ErrorActionPreference = 'Stop'\nAdd-Type -TypeDefinition @'\n${CORE_AUDIO_CS}\n'@\n${body}`;
  return runPowerShell(script);
}

const MEDIA_KEYS = {
  playpause: 0xb3,
  next: 0xb0,
  previous: 0xb1,
  stop: 0xb2,
  volup: 0xae,
  voldown: 0xaf,
  volmute: 0xad,
} as const;

export const windowsConnector = {
  async getAudioState(flow: AudioFlow): Promise<AudioStatus | null> {
    try {
      const out = await audioScript(`[StreamDeckAudio]::GetState(${flow})`);
      const [muted, volume] = out.split(';');
      return { muted: muted === '1', volume: parseInt(volume, 10) || 0 };
    } catch (err) {
      console.error('[Windows] Get audio state failed:', err);
      return null;
    }
  },

  async toggleMute(flow: AudioFlow): Promise<AudioStatus | null> {
    try {
      await audioScript(`[StreamDeckAudio]::ToggleMute(${flow})`);
      return this.getAudioState(flow);
    } catch (err) {
      console.error('[Windows] Toggle mute failed:', err);
      return null;
    }
  },

  async setMute(flow: AudioFlow, muted: boolean): Promise<boolean> {
    try {
      await audioScript(`[StreamDeckAudio]::SetMute(${flow}, [bool]::Parse('${muted}'))`);
      return true;
    } catch (err) {
      console.error('[Windows] Set mute failed:', err);
      return false;
    }
  },

  async setVolume(flow: AudioFlow, percent: number): Promise<number | null> {
    try {
      const clamped = Math.max(0, Math.min(100, Math.round(percent)));
      await audioScript(`[StreamDeckAudio]::SetVolume(${flow}, ${(clamped / 100).toFixed(4)})`);
      return clamped;
    } catch (err) {
      console.error('[Windows] Set volume failed:', err);
      return null;
    }
  },

  async adjustVolume(flow: AudioFlow, direction: 'up' | 'down'): Promise<number | null> {
    const current = await this.getAudioState(flow);
    if (!current) return null;
    const next = Math.max(0, Math.min(100, current.volume + (direction === 'up' ? 5 : -5)));
    return this.setVolume(flow, next);
  },

  async mediaKey(key: keyof typeof MEDIA_KEYS): Promise<boolean> {
    try {
      const script = `$ErrorActionPreference = 'Stop'\nAdd-Type -TypeDefinition @'\n${KEYBD_CS}\n'@\n[StreamDeckKeys]::Press(${MEDIA_KEYS[key]})`;
      await runPowerShell(script);
      return true;
    } catch (err) {
      console.error('[Windows] Media key failed:', err);
      return false;
    }
  },

  async sendKeys(tokens: string[]): Promise<{ success: boolean; error?: string }> {
    const send = tokensToSendKeys(tokens);
    if (!send) {
      return { success: false, error: 'Unsupported key combination for Windows' };
    }

    const escaped = send.replace(/'/g, "''");
    const script =
      `$ErrorActionPreference = 'Stop'\n` +
      `Add-Type -AssemblyName System.Windows.Forms\n` +
      `[System.Windows.Forms.SendKeys]::SendWait('${escaped}')`;

    try {
      await runPowerShell(script);
      return { success: true };
    } catch (err) {
      return { success: false, error: `Windows SendKeys failed: ${err}` };
    }
  },
};

const SPECIAL_KEYS: Record<string, string> = {
  return: '{ENTER}',
  enter: '{ENTER}',
  tab: '{TAB}',
  escape: '{ESC}',
  esc: '{ESC}',
  backspace: '{BACKSPACE}',
  delete: '{DELETE}',
  insert: '{INSERT}',
  home: '{HOME}',
  end: '{END}',
  page_up: '{PGUP}',
  page_down: '{PGDN}',
  up: '{UP}',
  down: '{DOWN}',
  left: '{LEFT}',
  right: '{RIGHT}',
};

function tokensToSendKeys(tokens: string[]): string | null {
  let prefix = '';
  let main: string | null = null;

  for (const raw of tokens) {
    const token = raw.toLowerCase();

    if (token === 'ctrl' || token === 'control') {
      prefix += '^';
    } else if (token === 'alt') {
      prefix += '%';
    } else if (token === 'shift') {
      prefix += '+';
    } else if (token === 'super' || token === 'cmd' || token === 'command' || token === 'meta') {
      // SendKeys has no Windows-key support
      return null;
    } else if (/^f([1-9]|1[0-2])$/.test(token)) {
      main = `{${token.toUpperCase()}}`;
    } else if (SPECIAL_KEYS[token]) {
      main = SPECIAL_KEYS[token];
    } else if (token === 'space') {
      main = ' ';
    } else if (token.length === 1) {
      main = escapeSendKeysChar(token);
    } else {
      return null;
    }
  }

  if (!main) return null;
  return prefix + main;
}

function escapeSendKeysChar(char: string): string {
  if ('+^%~(){}[]'.includes(char)) {
    return `{${char}}`;
  }
  return char;
}
