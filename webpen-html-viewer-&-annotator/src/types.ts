/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point {
  x: number; // in document coordinates
  y: number; // in document coordinates
  pressure: number; // 0.0 to 1.0 (or simulated velocity-based pressure)
}

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  size: number;
  opacity: number;
  createdAt: number; // timestamp in ms
}

export type Tool = 'pen' | 'eraser' | 'cursor';

export type ToolbarDockPosition = 'top' | 'bottom' | 'left' | 'right' | 'free';

export interface ToolbarState {
  dockPosition: ToolbarDockPosition;
  x: number; // active if free
  y: number; // active if free
  isCollapsed: boolean;
}

export interface PresetColor {
  hex: string;
  name: string;
}

export interface WebPenSettings {
  theme: 'light' | 'dark';
  toolbarDock: ToolbarDockPosition;
  penSize: number;
  eraserSize: number;
  selectedTool: Tool;
  selectedColor: string; // Hex code
  opacity: number; // Brush opacity: 0.0 to 1.0
  lastFolder: string;
  fadeDurationMs: number; // time ink stays before fading (default 10000)
  targetFps: 60 | 120 | 144;
  showPressureIndicator: boolean;
  documentWidth: 'fluid' | '375px' | '768px' | '1200px' | '1440px';
  cursorStyle: 'colored-dot' | 'precision-circle' | 'pencil' | 'plus' | 'brush-tip' | 'square-outline' | 'normal';
  canvasMode: 'document' | 'viewport';
}
