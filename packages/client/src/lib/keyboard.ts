import type React from 'react';

const MODIFIER_KEYS = new Set([
  'Control',
  'Alt',
  'Shift',
  'Meta',
  'AltGraph',
  'CapsLock',
]);

/** Punctuation and special keys mapped to xdotool-compatible key names. */
const KEY_MAP: Record<string, string> = {
  ' ': 'space',
  Enter: 'Return',
  Escape: 'Escape',
  Backspace: 'BackSpace',
  Tab: 'Tab',
  Delete: 'Delete',
  Insert: 'Insert',
  Home: 'Home',
  End: 'End',
  PageUp: 'Page_Up',
  PageDown: 'Page_Down',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  PrintScreen: 'Print',
  '-': 'minus',
  '=': 'equal',
  '[': 'bracketleft',
  ']': 'bracketright',
  '\\': 'backslash',
  ';': 'semicolon',
  "'": 'apostrophe',
  '`': 'grave',
  ',': 'comma',
  '.': 'period',
  '/': 'slash',
};

export function isModifierKey(key: string): boolean {
  return MODIFIER_KEYS.has(key);
}

export function modifiersFromEvent(e: React.KeyboardEvent | KeyboardEvent): string[] {
  const mods: string[] = [];
  if (e.ctrlKey) mods.push('ctrl');
  if (e.altKey) mods.push('alt');
  if (e.shiftKey) mods.push('shift');
  if (e.metaKey) mods.push('super');
  return mods;
}

export function keyToToken(key: string): string | null {
  if (!key) return null;
  if (KEY_MAP[key]) return KEY_MAP[key];

  // F1..F24
  if (/^F\d{1,2}$/i.test(key)) {
    const n = parseInt(key.slice(1), 10);
    if (n >= 1 && n <= 24) return `F${n}`;
  }

  // Single printable character (letters/digits)
  if (key.length === 1) {
    if (/[a-zA-Z0-9]/.test(key)) return key.toLowerCase();
    // Non-mapped punctuation: ignore unsafe symbols
    return null;
  }

  // Named keys xdotool understands (End, Home, Menu, Num_Lock...)
  if (/^[A-Za-z][A-Za-z0-9_]*$/.test(key)) {
    return key;
  }

  return null;
}

export function formatShortcut(keys: string[]): string {
  if (keys.length === 0) return '';
  const pretty: Record<string, string> = {
    ctrl: 'Ctrl',
    alt: 'Alt',
    shift: 'Shift',
    super: 'Super',
    Return: 'Enter',
    space: 'Space',
    BackSpace: 'Backspace',
    Page_Up: 'Page Up',
    Page_Down: 'Page Down',
  };
  return keys.map((k) => pretty[k] ?? (k.length === 1 ? k.toUpperCase() : k)).join(' + ');
}
