import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import type { Control, Profile, Page } from '@stream-deck/shared';
import { DEFAULT_COLUMNS, DEFAULT_ROWS } from '@stream-deck/shared';

function createDefaultPage(name: string = 'Page 1'): Page {
  return {
    id: uuidv4(),
    name,
    controls: [
      {
        id: 'btn-play',
        type: 'button',
        label: 'Play/Pause',
        position: { x: 0, y: 0 },
        size: { width: 1, height: 1 },
        style: {
          backgroundColor: '#3f3f46',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'multimedia.play',
        actionConfig: {},
      },
      {
        id: 'btn-next',
        type: 'button',
        label: 'Next',
        position: { x: 1, y: 0 },
        size: { width: 1, height: 1 },
        style: {
          backgroundColor: '#3f3f46',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'multimedia.next',
        actionConfig: {},
      },
      {
        id: 'btn-prev',
        type: 'button',
        label: 'Previous',
        position: { x: 2, y: 0 },
        size: { width: 1, height: 1 },
        style: {
          backgroundColor: '#3f3f46',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'multimedia.previous',
        actionConfig: {},
      },
      {
        id: 'btn-mute',
        type: 'button',
        label: 'Mute',
        position: { x: 3, y: 0 },
        size: { width: 1, height: 1 },
        style: {
          backgroundColor: '#3f3f46',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'multimedia.mute',
        actionConfig: {},
      },
      {
        id: 'slider-volume',
        type: 'slider',
        label: 'Volume',
        position: { x: 0, y: 1 },
        size: { width: 5, height: 1 },
        style: {
          backgroundColor: '#27272a',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'multimedia.volume.set',
        actionConfig: {},
        min: 0,
        max: 100,
        step: 5,
      },
      {
        id: 'btn-vol-up',
        type: 'button',
        label: 'Vol +',
        position: { x: 0, y: 2 },
        size: { width: 2, height: 1 },
        style: {
          backgroundColor: '#6366f1',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'multimedia.volume.up',
        actionConfig: {},
      },
      {
        id: 'btn-vol-down',
        type: 'button',
        label: 'Vol -',
        position: { x: 2, y: 2 },
        size: { width: 2, height: 1 },
        style: {
          backgroundColor: '#6366f1',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'multimedia.volume.down',
        actionConfig: {},
      },
      {
        id: 'btn-screenshot',
        type: 'button',
        label: 'Screenshot',
        position: { x: 4, y: 0 },
        size: { width: 1, height: 1 },
        style: {
          backgroundColor: '#3f3f46',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'keyboard.shortcut',
        actionConfig: { keys: ['Print'] },
      },
      {
        id: 'btn-fullscreen',
        type: 'button',
        label: 'Fullscreen',
        position: { x: 4, y: 2 },
        size: { width: 1, height: 1 },
        style: {
          backgroundColor: '#27272a',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'keyboard.shortcut',
        actionConfig: { keys: ['F11'] },
      },
    ],
  };
}

function createMicObsPage(): Page {
  const makeControl = (
    id: string,
    label: string,
    x: number,
    y: number,
    actionId: string,
    actionConfig: Record<string, unknown> = {},
    backgroundColor = '#2f2f38',
    width = 1,
  ): Control => ({
    id,
    type: 'button',
    label,
    position: { x, y },
    size: { width, height: 1 },
    style: { backgroundColor, textColor: '#fafafa', borderRadius: 12 },
    actionId,
    actionConfig,
  });

  const micSlider: Control = {
    id: 'slider-mic',
    type: 'slider',
    label: 'Mic',
    position: { x: 0, y: 2 },
    size: { width: 5, height: 1 },
    style: { backgroundColor: '#27272a', textColor: '#fafafa', borderRadius: 12 },
    actionId: 'mic.volume.set',
    actionConfig: { value: 50 },
    min: 0,
    max: 100,
    step: 5,
  };

  return {
    id: uuidv4(),
    name: 'Mic & OBS',
    controls: [
      makeControl('btn-mic-mute', 'Mic', 0, 0, 'mic.mute', {}, '#4f46e5'),
      makeControl('btn-mic-vol-down', 'Mic -', 1, 0, 'mic.volume.down'),
      makeControl('btn-mic-vol-up', 'Mic +', 2, 0, 'mic.volume.up'),
      makeControl('btn-obs-stream', 'Stream', 3, 0, 'obs.streaming.toggle', {}, '#991b1b'),
      makeControl('btn-obs-record', 'Record', 4, 0, 'obs.recording.toggle', {}, '#991b1b'),

      makeControl('btn-obs-scene-prev', 'Escena -', 0, 1, 'obs.scene.previous'),
      makeControl('btn-obs-scene-next', 'Escena +', 1, 1, 'obs.scene.next'),
      makeControl('btn-obs-studio', 'Estudio', 2, 1, 'obs.studio.toggle'),
      makeControl('btn-obs-replay', 'Replay', 3, 1, 'obs.replay.toggle'),
      makeControl('btn-obs-virtualcam', 'Cámara', 4, 1, 'obs.virtualcam.toggle'),

      micSlider,
    ],
  };
}

function createDefaultProfile(name: string = 'Default Profile'): Profile {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    name,
    description: 'Default stream deck profile',
    pages: [createDefaultPage(), createMicObsPage()],
    createdAt: now,
    updatedAt: now,
  };
}

class ProfileManager {
  private profiles = new Map<string, Profile>();
  private activeProfileId: string | null = null;
  private dataDir: string;

  constructor(dataDir: string) {
    this.dataDir = dataDir;
    this.ensureDataDir();
    this.loadFromDisk();
  }

  private ensureDataDir(): void {
    if (!existsSync(this.dataDir)) {
      mkdirSync(this.dataDir, { recursive: true });
    }
  }

  private getProfilesFilePath(): string {
    return join(this.dataDir, 'profiles.json');
  }

  private loadFromDisk(): void {
    const filePath = this.getProfilesFilePath();
    if (existsSync(filePath)) {
      try {
        const data = JSON.parse(readFileSync(filePath, 'utf-8'));
        for (const profile of data.profiles || []) {
          this.profiles.set(profile.id, profile);
        }
        this.activeProfileId = data.activeProfileId || null;
        console.log(`[Profiles] Loaded ${this.profiles.size} profiles from disk`);
      } catch (err) {
        console.error('[Profiles] Failed to load profiles:', err);
      }
    }

    // If no profiles exist, create a default one
    if (this.profiles.size === 0) {
      const defaultProfile = createDefaultProfile();
      this.profiles.set(defaultProfile.id, defaultProfile);
      this.activeProfileId = defaultProfile.id;
      this.saveToDisk();
      console.log('[Profiles] Created default profile');
    }

    // Ensure active profile has default controls if empty
    const activeProfile = this.getActiveProfile();
    if (activeProfile && activeProfile.pages[0].controls.length === 0) {
      console.log('[Profiles] Adding default controls to empty profile');
      const oldPageId = activeProfile.pages[0].id;
      const oldPageName = activeProfile.pages[0].name;
      const newPage = createDefaultPage(oldPageName);
      newPage.id = oldPageId; // Keep the same ID
      activeProfile.pages[0] = newPage;
      this.saveProfile(activeProfile);
    } else if (
      activeProfile &&
      activeProfile.name === 'Default Profile' &&
      !activeProfile.pages[0].controls.some((c) => c.id === 'btn-fullscreen')
    ) {
      // Migrate the sample profile to fill the empty fifth slot of the last row
      console.log('[Profiles] Migrating default profile (adding Fullscreen key)');
      activeProfile.pages[0].controls.push({
        id: 'btn-fullscreen',
        type: 'button',
        label: 'Fullscreen',
        position: { x: 4, y: 2 },
        size: { width: 1, height: 1 },
        style: {
          backgroundColor: '#27272a',
          textColor: '#fafafa',
          borderRadius: 12,
        },
        actionId: 'keyboard.shortcut',
        actionConfig: { keys: ['F11'] },
      });
      this.saveProfile(activeProfile);
    }

    // Add the mic/OBS demo page to the sample profile
    if (
      activeProfile &&
      activeProfile.name === 'Default Profile' &&
      !activeProfile.pages.some((p) => p.name === 'Mic & OBS')
    ) {
      console.log('[Profiles] Migrating default profile (adding Mic & OBS page)');
      activeProfile.pages.push(createMicObsPage());
      this.saveProfile(activeProfile);
    }
  }

  private saveToDisk(): void {
    const filePath = this.getProfilesFilePath();
    const data = {
      profiles: Array.from(this.profiles.values()),
      activeProfileId: this.activeProfileId,
    };
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  listProfiles(): Profile[] {
    return Array.from(this.profiles.values());
  }

  loadProfile(id: string): Profile | null {
    const profile = this.profiles.get(id);
    if (profile) {
      this.activeProfileId = id;
      this.saveToDisk();
    }
    return profile || null;
  }

  getActiveProfile(): Profile | null {
    if (!this.activeProfileId) return null;
    return this.profiles.get(this.activeProfileId) || null;
  }

  saveProfile(profile: Profile): void {
    profile.updatedAt = new Date().toISOString();
    this.profiles.set(profile.id, profile);
    this.saveToDisk();
  }

  deleteProfile(id: string): void {
    if (this.profiles.size <= 1) {
      throw new Error('Cannot delete the last profile');
    }
    this.profiles.delete(id);
    if (this.activeProfileId === id) {
      this.activeProfileId = this.profiles.keys().next().value || null;
    }
    this.saveToDisk();
  }

  createProfile(name: string): Profile {
    const profile = createDefaultProfile(name);
    this.profiles.set(profile.id, profile);
    this.saveToDisk();
    return profile;
  }
}

let profileManagerInstance: ProfileManager | null = null;

export function initProfileManager(dataDir: string): ProfileManager {
  profileManagerInstance = new ProfileManager(dataDir);
  return profileManagerInstance;
}

export const profileManager = {
  listProfiles: (): Profile[] => profileManagerInstance?.listProfiles() || [],
  loadProfile: (id: string): Profile | null => profileManagerInstance?.loadProfile(id) || null,
  getActiveProfile: (): Profile | null => profileManagerInstance?.getActiveProfile() || null,
  saveProfile: (profile: Profile): void => profileManagerInstance?.saveProfile(profile),
  deleteProfile: (id: string): void => profileManagerInstance?.deleteProfile(id),
  createProfile: (name: string): Profile => {
    if (!profileManagerInstance) throw new Error('Profile manager not initialized');
    return profileManagerInstance.createProfile(name);
  },
};
