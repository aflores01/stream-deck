import React, { useEffect, useState } from 'react';
import type { Control, ActionType } from '@stream-deck/shared';
import { ShortcutRecorder } from './ShortcutRecorder';
import { MacroEditor, type MacroStep } from './MacroEditor';

interface PropertyEditorProps {
  control: Control;
  onSave: (control: Control) => void;
  onCancel: () => void;
  onDelete: (controlId: string) => void;
}

const CATEGORIES = ['Multimedia', 'Micrófono', 'Teclado', 'OBS', 'Aplicaciones', 'Sistema'] as const;

const actionTypes: Array<{ type: ActionType; label: string; category: (typeof CATEGORIES)[number] }> = [
  { type: 'multimedia.play', label: 'Play/Pause', category: 'Multimedia' },
  { type: 'multimedia.next', label: 'Siguiente pista', category: 'Multimedia' },
  { type: 'multimedia.previous', label: 'Pista anterior', category: 'Multimedia' },
  { type: 'multimedia.mute', label: 'Silenciar salida', category: 'Multimedia' },
  { type: 'multimedia.volume.up', label: 'Subir volumen', category: 'Multimedia' },
  { type: 'multimedia.volume.down', label: 'Bajar volumen', category: 'Multimedia' },
  { type: 'multimedia.volume.set', label: 'Establecer volumen', category: 'Multimedia' },

  { type: 'mic.mute', label: 'Silenciar micrófono', category: 'Micrófono' },
  { type: 'mic.volume.up', label: 'Subir volumen de micrófono', category: 'Micrófono' },
  { type: 'mic.volume.down', label: 'Bajar volumen de micrófono', category: 'Micrófono' },
  { type: 'mic.volume.set', label: 'Establecer volumen de micrófono', category: 'Micrófono' },

  { type: 'keyboard.shortcut', label: 'Atajo de teclado', category: 'Teclado' },
  { type: 'keyboard.macro', label: 'Macro (secuencia)', category: 'Teclado' },

  { type: 'obs.scene.switch', label: 'Cambiar escena', category: 'OBS' },
  { type: 'obs.scene.next', label: 'Siguiente escena', category: 'OBS' },
  { type: 'obs.scene.previous', label: 'Escena anterior', category: 'OBS' },
  { type: 'obs.source.toggle', label: 'Mostrar/ocultar fuente', category: 'OBS' },
  { type: 'obs.streaming.toggle', label: 'Streaming on/off', category: 'OBS' },
  { type: 'obs.stream.start', label: 'Iniciar streaming', category: 'OBS' },
  { type: 'obs.stream.stop', label: 'Detener streaming', category: 'OBS' },
  { type: 'obs.recording.toggle', label: 'Grabación on/off', category: 'OBS' },
  { type: 'obs.record.start', label: 'Iniciar grabación', category: 'OBS' },
  { type: 'obs.record.stop', label: 'Detener grabación', category: 'OBS' },
  { type: 'obs.replay.toggle', label: 'Replay buffer on/off', category: 'OBS' },
  { type: 'obs.virtualcam.toggle', label: 'Cámara virtual on/off', category: 'OBS' },
  { type: 'obs.studio.toggle', label: 'Modo estudio on/off', category: 'OBS' },
  { type: 'obs.mute.toggle', label: 'Silenciar fuente OBS', category: 'OBS' },
  { type: 'obs.volume.set', label: 'Volumen de fuente OBS', category: 'OBS' },

  { type: 'app.launch', label: 'Abrir aplicación', category: 'Aplicaciones' },

  { type: 'shell.command', label: 'Comando shell', category: 'Sistema' },
];

const inputClass =
  'w-full px-3 py-2 rounded-lg bg-deck-bg border border-deck-border text-sm text-deck-text focus:outline-none focus:border-deck-primary';

export function PropertyEditor({ control, onSave, onCancel, onDelete }: PropertyEditorProps) {
  const [editedControl, setEditedControl] = useState<Control>({ ...control });
  const [scenes, setScenes] = useState<string[]>([]);
  const [obsInputs, setObsInputs] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [scenesRes, inputsRes] = await Promise.all([
          fetch('/api/obs/scenes'),
          fetch('/api/obs/inputs'),
        ]);
        const scenesData = scenesRes.ok ? await scenesRes.json() : { scenes: [] };
        const inputsData = inputsRes.ok ? await inputsRes.json() : { inputs: [] };
        if (!cancelled) {
          setScenes(Array.isArray(scenesData.scenes) ? scenesData.scenes : []);
          setObsInputs(Array.isArray(inputsData.inputs) ? inputsData.inputs : []);
        }
      } catch {
        /* OBS not connected; keep free-text inputs */
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const patchConfig = (patch: Record<string, unknown>) => {
    setEditedControl((current) => ({
      ...current,
      actionConfig: { ...current.actionConfig, ...patch },
    }));
  };

  const actionId = editedControl.actionId;
  const isMicVolume = actionId === 'mic.volume.set';
  const isOutputVolume = actionId === 'multimedia.volume.set';
  const isObsVolume = actionId === 'obs.volume.set';
  const needsValue = isMicVolume || isOutputVolume || isObsVolume;
  const needsSource =
    actionId === 'obs.source.toggle' ||
    actionId === 'obs.mute.toggle' ||
    isObsVolume;

  const handleSave = () => onSave(editedControl);

  const handleDelete = () => {
    if (confirm('¿Eliminar este control?')) onDelete(control.id);
  };

  return (
    <div className="p-4 bg-deck-surface rounded-lg space-y-4 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-deck-muted">Editar Control</h3>
        <button onClick={handleDelete} className="text-xs text-red-500 hover:text-red-400">
          Eliminar
        </button>
      </div>

      {/* Label */}
      <div>
        <label className="block text-xs text-deck-muted mb-1">Etiqueta</label>
        <input
          type="text"
          value={editedControl.label}
          onChange={(e) => setEditedControl({ ...editedControl, label: e.target.value })}
          className={inputClass}
        />
      </div>

      {/* Position */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-deck-muted mb-1">Posición X</label>
          <input
            type="number"
            value={editedControl.position.x}
            onChange={(e) =>
              setEditedControl({
                ...editedControl,
                position: { ...editedControl.position, x: parseInt(e.target.value) || 0 },
              })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs text-deck-muted mb-1">Posición Y</label>
          <input
            type="number"
            value={editedControl.position.y}
            onChange={(e) =>
              setEditedControl({
                ...editedControl,
                position: { ...editedControl.position, y: parseInt(e.target.value) || 0 },
              })
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* Size */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-deck-muted mb-1">Ancho</label>
          <input
            type="number"
            value={editedControl.size.width}
            onChange={(e) =>
              setEditedControl({
                ...editedControl,
                size: { ...editedControl.size, width: parseInt(e.target.value) || 1 },
              })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs text-deck-muted mb-1">Alto</label>
          <input
            type="number"
            value={editedControl.size.height}
            onChange={(e) =>
              setEditedControl({
                ...editedControl,
                size: { ...editedControl.size, height: parseInt(e.target.value) || 1 },
              })
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* Colors */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-deck-muted mb-1">Color de Fondo</label>
          <input
            type="color"
            value={editedControl.style.backgroundColor || '#3f3f46'}
            onChange={(e) =>
              setEditedControl({
                ...editedControl,
                style: { ...editedControl.style, backgroundColor: e.target.value },
              })
            }
            className="w-full h-10 rounded-lg bg-deck-bg border border-deck-border cursor-pointer"
          />
        </div>
        <div>
          <label className="block text-xs text-deck-muted mb-1">Color de Texto</label>
          <input
            type="color"
            value={editedControl.style.textColor || '#fafafa'}
            onChange={(e) =>
              setEditedControl({
                ...editedControl,
                style: { ...editedControl.style, textColor: e.target.value },
              })
            }
            className="w-full h-10 rounded-lg bg-deck-bg border border-deck-border cursor-pointer"
          />
        </div>
      </div>

      {/* Action Type */}
      <div>
        <label className="block text-xs text-deck-muted mb-1">Acción</label>
        <select
          value={editedControl.actionId}
          onChange={(e) =>
            setEditedControl({
              ...editedControl,
              actionId: e.target.value as ActionType,
              actionConfig: {},
            })
          }
          className={inputClass}
        >
          {CATEGORIES.map((category) => (
            <optgroup key={category} label={category}>
              {actionTypes
                .filter((a) => a.category === category)
                .map((action) => (
                  <option key={action.type} value={action.type}>
                    {action.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* ---------- Action configuration ---------- */}

      {actionId === 'keyboard.shortcut' && (
        <div>
          <label className="block text-xs text-deck-muted mb-1">Combinación de teclas</label>
          <ShortcutRecorder
            value={(editedControl.actionConfig.keys as string[]) ?? []}
            onChange={(keys) => patchConfig({ keys })}
          />
        </div>
      )}

      {actionId === 'keyboard.macro' && (
        <div>
          <label className="block text-xs text-deck-muted mb-1">Secuencia de la macro</label>
          <MacroEditor
            steps={
              Array.isArray(editedControl.actionConfig.sequence)
                ? (editedControl.actionConfig.sequence as MacroStep[])
                : []
            }
            onChange={(sequence) => patchConfig({ sequence })}
          />
        </div>
      )}

      {actionId === 'app.launch' && (
        <div>
          <label className="block text-xs text-deck-muted mb-1">Ruta de la Aplicación</label>
          <input
            type="text"
            value={(editedControl.actionConfig.appPath as string) || ''}
            onChange={(e) => patchConfig({ appPath: e.target.value })}
            placeholder="/usr/bin/firefox"
            className={inputClass}
          />
        </div>
      )}

      {actionId === 'shell.command' && (
        <div>
          <label className="block text-xs text-deck-muted mb-1">Comando</label>
          <textarea
            value={(editedControl.actionConfig.command as string) || ''}
            onChange={(e) => patchConfig({ command: e.target.value })}
            placeholder="echo 'Hello World'"
            rows={3}
            className={inputClass}
          />
        </div>
      )}

      {actionId === 'obs.scene.switch' && (
        <div>
          <label className="block text-xs text-deck-muted mb-1">
            Escena {scenes.length === 0 && <span className="opacity-60">(conecta OBS para ver la lista)</span>}
          </label>
          <input
            type="text"
            list="obs-scenes"
            value={(editedControl.actionConfig.sceneName as string) || ''}
            onChange={(e) => patchConfig({ sceneName: e.target.value })}
            placeholder="Scene 1"
            className={inputClass}
          />
          <datalist id="obs-scenes">
            {scenes.map((scene) => (
              <option key={scene} value={scene} />
            ))}
          </datalist>
        </div>
      )}

      {needsSource && (
        <div>
          <label className="block text-xs text-deck-muted mb-1">
            Fuente {obsInputs.length === 0 && <span className="opacity-60">(conecta OBS para ver la lista)</span>}
          </label>
          <input
            type="text"
            list="obs-inputs"
            value={(editedControl.actionConfig.sourceName as string) || ''}
            onChange={(e) => patchConfig({ sourceName: e.target.value })}
            placeholder="Mic/Aux"
            className={inputClass}
          />
          <datalist id="obs-inputs">
            {obsInputs.map((input) => (
              <option key={input} value={input} />
            ))}
          </datalist>
        </div>
      )}

      {needsValue && (
        <div>
          <label className="block text-xs text-deck-muted mb-1">
            Valor inicial: <span className="text-deck-text">{Number(editedControl.actionConfig.value ?? 50)}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Number(editedControl.actionConfig.value ?? 50)}
            onChange={(e) => patchConfig({ value: parseInt(e.target.value, 10) })}
            className="w-full accent-deck-primary"
          />
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={handleSave}
          className="flex-1 px-4 py-2 rounded-lg bg-deck-primary text-white text-sm font-medium btn-press"
        >
          Guardar
        </button>
        <button
          onClick={onCancel}
          className="flex-1 px-4 py-2 rounded-lg bg-deck-bg border border-deck-border text-sm text-deck-text btn-press"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
