import { create } from 'zustand';

interface EditorState {
  isEditing: boolean;
  selectedControlId: string | null;
  editorMode: 'layout' | 'properties';

  setEditing: (editing: boolean) => void;
  setSelectedControl: (controlId: string | null) => void;
  setEditorMode: (mode: 'layout' | 'properties') => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  isEditing: false,
  selectedControlId: null,
  editorMode: 'layout',

  setEditing: (editing) => set({ isEditing: editing }),
  setSelectedControl: (controlId) => set({ selectedControlId: controlId }),
  setEditorMode: (mode) => set({ editorMode: mode }),
}));
