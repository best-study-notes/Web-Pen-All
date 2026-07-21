/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  GripHorizontal, MousePointer, Pencil, Eraser, Trash2, 
  ZoomIn, ZoomOut, Maximize, Settings as SettingsIcon,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Sun, Moon, LayoutGrid, Sliders, Anchor, HelpCircle,
  RefreshCw
} from 'lucide-react';
import { Tool, ToolbarDockPosition, WebPenSettings } from '../types';

interface ToolbarProps {
  settings: WebPenSettings;
  updateSettings: (newSettings: Partial<WebPenSettings>) => void;
  onClear: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onReload: () => void;
  toggleColorPicker: () => void;
  showColorPicker: boolean;
  toggleSettingsPanel: () => void;
  showSettingsPanel: boolean;
  isDrawingActive: boolean;
}

export default function Toolbar({
  settings,
  updateSettings,
  onClear,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onReload,
  toggleColorPicker,
  showColorPicker,
  toggleSettingsPanel,
  showSettingsPanel,
  isDrawingActive,
}: ToolbarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dragPosition, setDragPosition] = useState({ x: window.innerWidth / 2 - 180, y: 30 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Auto-hide toolbar is disabled to guarantee it is always visible
  const isToolbarHidden = false;

  // Handle Dragging
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (settings.toolbarDock !== 'free') {
      // Snapped - dragging starts snapping out of dock
      updateSettings({ toolbarDock: 'free' });
      const rect = toolbarRef.current?.getBoundingClientRect();
      if (rect) {
        setDragPosition({ x: e.clientX - rect.width / 2, y: Math.max(10, e.clientY - 15) });
      }
    }
    
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - dragPosition.x,
      y: e.clientY - dragPosition.y
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.stopPropagation();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    
    let newX = e.clientX - dragStartRef.current.x;
    let newY = e.clientY - dragStartRef.current.y;

    // Bounds checking
    const width = toolbarRef.current?.offsetWidth || 360;
    const height = toolbarRef.current?.offsetHeight || 60;
    newX = Math.max(10, Math.min(window.innerWidth - width - 10, newX));
    newY = Math.max(10, Math.min(window.innerHeight - height - 10, newY));

    setDragPosition({ x: newX, y: newY });
    e.stopPropagation();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    e.stopPropagation();
  };

  // Dock Snapping helpers
  const handleDockChange = (dock: ToolbarDockPosition) => {
    updateSettings({ toolbarDock: dock });
    // Reset positions based on dock
    if (dock === 'free') {
      setDragPosition({ x: window.innerWidth / 2 - 180, y: window.innerHeight - 90 });
    }
  };

  // Compute toolbar container styles based on docking configuration
  const getDockClasses = () => {
    if (isToolbarHidden) {
      // Hidden class (slide off-screen or fade out)
      switch (settings.toolbarDock) {
        case 'top': return 'top-0 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 pointer-events-none';
        case 'bottom': return 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full opacity-0 pointer-events-none';
        case 'left': return 'left-0 top-1/2 -translate-y-1/2 -translate-x-full opacity-0 pointer-events-none';
        case 'right': return 'right-0 top-1/2 -translate-y-1/2 translate-x-full opacity-0 pointer-events-none';
        case 'free': return 'opacity-15 hover:opacity-100 transition-opacity';
      }
    }

    switch (settings.toolbarDock) {
      case 'top':
        return 'top-4 left-1/2 -translate-x-1/2 flex-row rounded-full';
      case 'bottom':
        return 'bottom-4 left-1/2 -translate-x-1/2 flex-row rounded-full';
      case 'left':
        return 'left-4 top-1/2 -translate-y-1/2 flex-col rounded-3xl';
      case 'right':
        return 'right-4 top-1/2 -translate-y-1/2 flex-col rounded-3xl';
      case 'free':
        return 'flex-row rounded-2xl';
    }
  };

  const isVertical = settings.toolbarDock === 'left' || settings.toolbarDock === 'right';

  // Toggle Collapse
  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <>
      {/* Draggable/Docked Toolbar Container */}
      <div
        id="webpen-toolbar"
        ref={toolbarRef}
        style={settings.toolbarDock === 'free' ? {
          position: 'fixed',
          left: `${dragPosition.x}px`,
          top: `${dragPosition.y}px`,
          zIndex: 1000,
        } : {
          position: 'fixed',
          zIndex: 1000,
        }}
        className={`flex items-center gap-1.5 p-2 transition-all duration-300 select-none
          ${getDockClasses()}
          ${settings.theme === 'dark' 
            ? 'bg-slate-950/85 text-slate-100 border border-slate-800 shadow-2xl backdrop-blur-lg' 
            : 'bg-white/85 text-slate-800 border border-slate-200/80 shadow-xl backdrop-blur-lg'
          }
        `}
      >
        {/* DRAG HANDLE - only shown or functional in free mode or snapping out */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className={`flex items-center justify-center p-1 cursor-grab active:cursor-grabbing text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors
            ${isVertical ? 'w-full h-6 border-b border-slate-200/50 dark:border-slate-800/50 mb-1' : 'h-8 w-6 border-r border-slate-200/50 dark:border-slate-800/50 mr-1'}
          `}
          title="Drag to Move Toolbar"
        >
          <GripHorizontal size={16} className={isVertical ? '' : 'rotate-90'} />
        </div>

        {/* TOOLBAR CONTROLS (collapsible) */}
        {!isCollapsed && (
          <div className={`flex items-center gap-1 ${isVertical ? 'flex-col' : 'flex-row'}`}>
            
            {/* TOOL SELECTOR BLOCK */}
            <div className={`flex items-center gap-1 p-0.5 rounded-xl ${settings.theme === 'dark' ? 'bg-slate-900/60' : 'bg-slate-100/80'} ${isVertical ? 'flex-col' : 'flex-row'}`}>
              
              {/* Interactive Cursor Tool */}
              <button
                onClick={() => updateSettings({ selectedTool: 'cursor' })}
                className={`p-2 rounded-lg transition-all relative ${
                  settings.selectedTool === 'cursor'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
                title="Cursor (Interact with Page)"
              >
                <MousePointer size={16} />
                {settings.selectedTool === 'cursor' && (
                  <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-white rounded-full" />
                )}
              </button>

              {/* Drawing Pen Tool */}
              <button
                onClick={() => updateSettings({ selectedTool: 'pen' })}
                className={`p-2 rounded-lg transition-all relative ${
                  settings.selectedTool === 'pen'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
                title="Pen Tool (Draw)"
              >
                <Pencil size={16} />
                {settings.selectedTool === 'pen' && (
                  <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-white rounded-full" />
                )}
              </button>

              {/* Eraser Tool */}
              <button
                onClick={() => updateSettings({ selectedTool: 'eraser' })}
                className={`p-2 rounded-lg transition-all relative ${
                  settings.selectedTool === 'eraser'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
                title="Eraser Tool"
              >
                <Eraser size={16} />
                {settings.selectedTool === 'eraser' && (
                  <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-white rounded-full" />
                )}
              </button>
            </div>

            {/* SEPARATOR */}
            <div className={`border-slate-200/80 dark:border-slate-800/80 ${isVertical ? 'w-full border-t my-1' : 'h-6 border-l mx-1'}`} />

            {/* COLOR SWITCHER TRIGGER */}
            <button
              onClick={toggleColorPicker}
              className={`p-2 rounded-xl transition-all relative flex items-center justify-center border ${
                showColorPicker
                  ? 'bg-slate-100 dark:bg-slate-800 border-blue-500/50 shadow-md'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-900 border-transparent text-slate-600 dark:text-slate-300'
              }`}
              title="Adjust Pen Colors & Opacity"
            >
              <div 
                className="w-5 h-5 rounded-full border border-white/20 shadow-inner flex items-center justify-center"
                style={{ backgroundColor: settings.selectedColor, opacity: settings.opacity }}
              >
                <div className="w-2.5 h-2.5 bg-white/20 rounded-full" />
              </div>
            </button>

            {/* QUICK SLIDERS (only in horizontal expanded toolbar to avoid clutter) */}
            {!isVertical && settings.selectedTool === 'pen' && (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-800/30 text-[10px] font-bold">
                <span className="text-slate-400 uppercase">Size</span>
                <input
                  type="range"
                  min="0.5"
                  max="40"
                  step="0.1"
                  value={settings.penSize}
                  onChange={(e) => updateSettings({ penSize: parseFloat(e.target.value) })}
                  className="w-16 accent-blue-500 h-1 rounded bg-slate-200 dark:bg-slate-800 appearance-none cursor-pointer"
                />
                <span className="font-mono text-slate-500 w-8 text-right">{settings.penSize.toFixed(1)}px</span>
              </div>
            )}

            {!isVertical && settings.selectedTool === 'eraser' && (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-800/30 text-[10px] font-bold">
                <span className="text-slate-400 uppercase">Eraser</span>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={settings.eraserSize}
                  onChange={(e) => updateSettings({ eraserSize: parseInt(e.target.value) })}
                  className="w-16 accent-blue-500 h-1 rounded bg-slate-200 dark:bg-slate-800 appearance-none cursor-pointer"
                />
                <span className="font-mono text-slate-500 w-6 text-right">{settings.eraserSize}px</span>
              </div>
            )}

            {/* ACTION BLOCK: ZOOM & CLEAR */}
            <div className={`flex items-center gap-1 ${isVertical ? 'flex-col' : 'flex-row'}`}>
              
              {/* Clear Canvas */}
              <button
                onClick={onClear}
                className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 transition-all active:scale-90"
                title="Clear All Drawing Strokes"
              >
                <Trash2 size={16} />
              </button>

              {/* Reload Page */}
              <button
                onClick={onReload}
                className="p-2 rounded-lg text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-600 transition-all active:rotate-180 duration-500"
                title="Reload Webpage/Document Content"
              >
                <RefreshCw size={16} />
              </button>

              <div className={`border-slate-200/80 dark:border-slate-800/80 ${isVertical ? 'w-full border-t my-1' : 'h-6 border-l mx-1'}`} />

              {/* Zoom Out */}
              <button
                onClick={onZoomOut}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all"
                title="Zoom Out HTML"
              >
                <ZoomOut size={16} />
              </button>

              {/* Reset Zoom */}
              <button
                onClick={onZoomReset}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all"
                title="Reset Zoom (Fit Width)"
              >
                <Maximize size={16} />
              </button>

              {/* Zoom In */}
              <button
                onClick={onZoomIn}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all"
                title="Zoom In HTML"
              >
                <ZoomIn size={16} />
              </button>
            </div>

            {/* SEPARATOR */}
            <div className={`border-slate-200/80 dark:border-slate-800/80 ${isVertical ? 'w-full border-t my-1' : 'h-6 border-l mx-1'}`} />

            {/* UI CONFIG CONTROLS */}
            <div className={`flex items-center gap-1 ${isVertical ? 'flex-col' : 'flex-row'}`}>
              
              {/* Theme Toggle */}
              <button
                onClick={() => updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-amber-500 dark:hover:text-amber-400 transition-all"
                title={settings.theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {settings.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>

              {/* Dock Position Rotation Shortcut */}
              <button
                onClick={() => {
                  const positions: ToolbarDockPosition[] = ['top', 'right', 'bottom', 'left', 'free'];
                  const currIdx = positions.indexOf(settings.toolbarDock);
                  const nextIdx = (currIdx + 1) % positions.length;
                  handleDockChange(positions[nextIdx]);
                }}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-500 transition-all"
                title={`Dock Status: Snapped to ${settings.toolbarDock.toUpperCase()}`}
              >
                <Anchor size={16} />
              </button>

              {/* Settings Panel Trigger */}
              <button
                onClick={toggleSettingsPanel}
                className={`p-2 rounded-lg transition-all ${
                  showSettingsPanel
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                title="Settings & HTML Templates"
              >
                <SettingsIcon size={16} />
              </button>
            </div>

          </div>
        )}

        {/* COLLAPSE / EXPAND TOGGLE BAR */}
        <button
          onClick={toggleCollapse}
          className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800
            ${isVertical ? 'w-full border-t border-slate-200/50 dark:border-slate-800/50 mt-1' : 'h-8 border-l border-slate-200/50 dark:border-slate-800/50 ml-1'}
          `}
          title={isCollapsed ? 'Expand Toolbar' : 'Collapse Toolbar'}
        >
          {isVertical ? (
            isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />
          ) : (
            isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />
          )}
        </button>
      </div>
    </>
  );
}
