import React from 'react';

interface ControlIconProps {
  actionId: string;
  iconUrl?: string;
}

/**
 * Crisp monochrome icon set for the deck keys.
 * Keeps a consistent 24x24 / stroke aesthetic across platforms,
 * avoiding the inconsistent emoji rendering between devices.
 */
export function ControlIcon({ actionId, iconUrl }: ControlIconProps) {
  if (iconUrl) {
    return <img src={iconUrl} alt="" draggable={false} />;
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {renderPaths(actionId)}
    </svg>
  );
}

function renderPaths(actionId: string): React.ReactNode {
  switch (actionId) {
    case 'multimedia.play':
      return (
        <>
          <path d="M7 5v14l9-7z" fill="currentColor" stroke="none" />
          <path d="M18 5v14" />
          <path d="M21 5v14" />
        </>
      );
    case 'multimedia.pause':
      return (
        <>
          <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
          <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
        </>
      );
    case 'multimedia.next':
      return (
        <>
          <path d="M5 5v14l9-7z" fill="currentColor" stroke="none" />
          <path d="M19 5v14" />
        </>
      );
    case 'multimedia.previous':
      return (
        <>
          <path d="M19 5v14l-9-7z" fill="currentColor" stroke="none" />
          <path d="M5 5v14" />
        </>
      );
    case 'multimedia.mute':
      return (
        <>
          <path d="M3 10v4h3.5L11 18V6L6.5 10H3z" fill="currentColor" stroke="none" />
          <path d="M16 9l5 6M21 9l-5 6" />
        </>
      );
    case 'multimedia.volume.up':
      return (
        <>
          <path d="M3 10v4h3.5L11 18V6L6.5 10H3z" fill="currentColor" stroke="none" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      );
    case 'multimedia.volume.down':
      return (
        <>
          <path d="M3 10v4h3.5L11 18V6L6.5 10H3z" fill="currentColor" stroke="none" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        </>
      );
    case 'multimedia.volume.set':
      return (
        <>
          <path d="M4 8h8M18 8h2" />
          <circle cx="15" cy="8" r="2.4" />
          <path d="M4 16h2M12 16h8" />
          <circle cx="9" cy="16" r="2.4" />
        </>
      );
    case 'keyboard.shortcut':
    case 'keyboard.hotkey':
    case 'keyboard.macro':
      return (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M6.5 10h.01M9.5 10h.01M12.5 10h.01M15.5 10h.01M18 10h.01M6.5 13h.01M9.5 13h.01M12.5 13h.01M15.5 13h.01M18 13h.01" />
          <path d="M7 16h10" />
        </>
      );
    case 'app.launch':
      return (
        <>
          <path d="M14.5 4.5c2.5-1.4 5-.9 5-.9s.5 2.5-.9 5c-1 1.7-3.6 4.3-5 5.7l-3.2-1.8-1.8-3.2c1.4-1.4 4-4 5.9-4.8Z" />
          <circle cx="15.5" cy="8.5" r="1.4" />
          <path d="M9 15l-3 3M12 18l-2 2M6 12l-2 2" />
        </>
      );
    case 'shell.command':
      return (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M7 9l3 3-3 3M13 15h4" />
        </>
      );
    case 'obs.scene.switch':
      return (
        <>
          <path d="M4 8h16v11H4z" />
          <path d="M4 8l3-4h13l-3 4" />
          <path d="M9 12l4 2.5L9 17z" fill="currentColor" stroke="none" />
        </>
      );
    case 'obs.source.toggle':
      return (
        <>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="2.8" />
        </>
      );
    case 'obs.streaming.toggle':
      return (
        <>
          <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
          <path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4" />
          <path d="M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" />
        </>
      );
    case 'obs.recording.toggle':
      return (
        <>
          <circle cx="12" cy="12" r="6.5" />
          <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
        </>
      );
    case 'obs.mute.toggle':
      return (
        <>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" />
          <path d="M4 4l16 16" />
        </>
      );
    default:
      return <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" />;
  }
}
