export interface ActionState {
  active?: boolean;
  value?: number;
  label?: string;
  color?: string;
}

export interface ActionResult {
  success: boolean;
  error?: string;
  state?: ActionState;
  /** When true, releasing the key will not clear the lit state (toggle actions). */
  keepActive?: boolean;
}
