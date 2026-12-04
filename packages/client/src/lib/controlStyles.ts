import type { Control } from '@stream-deck/shared';

const ACTION_ICONS: Record<string, string> = {
  'multimedia.play': '▶',
  'multimedia.pause': '⏸',
  'multimedia.next': '⏭',
  'multimedia.previous': '⏮',
  'multimedia.mute': '🔇',
  'multimedia.volume.up': '🔊',
  'multimedia.volume.down': '🔉',
  'multimedia.volume.set': '🎚',
  'keyboard.shortcut': '⌨',
  'keyboard.hotkey': '⌨',
  'keyboard.macro': '⌨',
  'app.launch': '🚀',
  'shell.command': '⌘',
  'obs.scene.switch': '🎬',
  'obs.source.toggle': '👁',
  'obs.streaming.toggle': '🔴',
  'obs.recording.toggle': '⏺',
  'obs.mute.toggle': '🎙',
};

export function getControlIcon(control: Control): string {
  return ACTION_ICONS[control.actionId] ?? '⚡';
}

export function getControlBackground(control: Control): string {
  return control.style.backgroundColor || '#2f2f38';
}

export function getControlTextColor(control: Control): string {
  return control.style.textColor || '#f4f4f5';
}
