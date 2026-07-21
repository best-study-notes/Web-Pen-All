/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Paintbrush, Layers, MousePointer, HelpCircle, X,
  Settings as SettingsIcon, ZoomIn, ZoomOut, Maximize, 
  Upload, ChevronDown, Check, Info, Library, Sparkles, Pencil
} from 'lucide-react';

import { Stroke, Tool, WebPenSettings, ToolbarDockPosition } from './types';
import { HTML_SAMPLES } from './data/samples';
import ColorPicker from './components/ColorPicker';
import Toolbar from './components/Toolbar';
import SettingsPanel from './components/SettingsPanel';
import HTMLViewer from './components/HTMLViewer';

export default function App() {
  // Load initial settings with fallback configurations
  const [settings, setSettings] = useState<WebPenSettings>(() => {
    const saved = localStorage.getItem('webpen_premium_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback below
      }
    }
    return {
      theme: 'light',
      toolbarDock: 'top',
      penSize: 6,
      eraserSize: 35,
      selectedTool: 'pen',
      selectedColor: '#ef4444',
      opacity: 1.0,
      lastFolder: 'SmartHome Hub v4 Landing Page',
      fadeDurationMs: 10000,
      targetFps: 120,
      showPressureIndicator: true,
      documentWidth: '1200px',
      cursorStyle: 'colored-dot',
      canvasMode: 'document',
    };
  });

  // Main Drawing stroke array (memory-only, decays automatically)
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  
  // HTML source content (defaults to first sample)
  const [htmlContent, setHtmlContent] = useState<string>(HTML_SAMPLES[0].content);
  const [activeFileName, setActiveFileName] = useState<string>(HTML_SAMPLES[0].title);

  // For custom imported files (HTML or PDF) via high performance local Blob URL
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'html' | 'pdf'>('html');

  // Zoom Level Controller (0.25 to 3.0)
  const [zoom, setZoom] = useState<number>(0.85);

  // State to force reloads of the loaded iframe documents or webpage URLs
  const [reloadKey, setReloadKey] = useState<number>(0);

  // Auto-calculated content dimensions
  const [documentHeight, setDocumentHeight] = useState<number>(1800);

  // UI Panel visibilities
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState<boolean>(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);

  // Save settings on change
  const updateSettings = (newSettings: Partial<WebPenSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('webpen_premium_settings', JSON.stringify(updated));
      return updated;
    });
  };

  // Zoom adjustments
  const handleZoomIn = () => setZoom((prev) => Math.min(3.0, prev + 0.1));
  const handleZoomOut = () => setZoom((prev) => Math.max(0.25, prev - 0.1));
  const handleZoomReset = () => {
    // Automatically fit to container width if possible, or reset to standard 1.0
    setZoom(1.0);
  };

  // Reset settings
  const handleResetSettings = () => {
    const defaults: WebPenSettings = {
      theme: 'light',
      toolbarDock: 'top',
      penSize: 6,
      eraserSize: 35,
      selectedTool: 'pen',
      selectedColor: '#ef4444',
      opacity: 1.0,
      lastFolder: 'SmartHome Hub v4 Landing Page',
      fadeDurationMs: 10000,
      targetFps: 120,
      showPressureIndicator: true,
      documentWidth: '1200px',
      cursorStyle: 'colored-dot',
      canvasMode: 'document',
    };
    setSettings(defaults);
    setZoom(0.85);
    localStorage.setItem('webpen_premium_settings', JSON.stringify(defaults));
  };

  // Keyboard Shortcuts Binding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing inside an input element
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      // Select Tools shortcuts
      if (e.key.toLowerCase() === 'p') {
        updateSettings({ selectedTool: 'pen' });
      } else if (e.key.toLowerCase() === 'e') {
        updateSettings({ selectedTool: 'eraser' });
      } else if (e.key.toLowerCase() === 'v' || e.key.toLowerCase() === 'c') {
        updateSettings({ selectedTool: 'cursor' });
      } else if (e.key === 'Escape') {
        setShowColorPicker(false);
        setShowSettingsPanel(false);
        setShowGuideModal(false);
      }

      // Zoom keys with Ctrl/Cmd
      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          handleZoomIn();
        } else if (e.key === '-') {
          e.preventDefault();
          handleZoomOut();
        } else if (e.key === '0') {
          e.preventDefault();
          handleZoomReset();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync overall workstation body classes for Light/Dark themes
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Determine floating ColorPicker alignment coordinates based on active toolbar settings
  const getColorPickerStyles = (): React.CSSProperties => {
    const toolbar = document.getElementById('webpen-toolbar');
    if (!toolbar) return { position: 'fixed', bottom: '80px', left: '16px' };

    const rect = toolbar.getBoundingClientRect();
    
    switch (settings.toolbarDock) {
      case 'top':
        return {
          position: 'fixed',
          top: `${rect.bottom + 12}px`,
          left: `${rect.left + rect.width / 2 - 136}px`, // center aligned to toolbar width
        };
      case 'bottom':
        return {
          position: 'fixed',
          top: `${rect.top - 410}px`, // render above
          left: `${rect.left + rect.width / 2 - 136}px`,
        };
      case 'left':
        return {
          position: 'fixed',
          top: `${rect.top}px`,
          left: `${rect.right + 12}px`, // render to right
        };
      case 'right':
        return {
          position: 'fixed',
          top: `${rect.top}px`,
          left: `${rect.left - 284}px`, // render to left (color picker width is ~272px)
        };
      case 'free':
        // If free floating, render relative to toolbar location
        const spaceBelow = window.innerHeight - rect.bottom;
        if (spaceBelow > 420) {
          return {
            position: 'fixed',
            top: `${rect.bottom + 12}px`,
            left: `${rect.left}px`,
          };
        } else {
          return {
            position: 'fixed',
            top: `${rect.top - 410}px`,
            left: `${rect.left}px`,
          };
        }
    }
  };

  return (
    <div id="webpen-workstation" className={`relative flex flex-col w-full h-screen overflow-hidden transition-colors duration-300 font-sans
      ${settings.theme === 'dark' 
        ? 'bg-slate-950 text-slate-100 bg-[radial-gradient(#1e293b_1.2px,transparent_1.2px)] [background-size:24px_24px]' 
        : 'bg-slate-50 text-slate-800 bg-[radial-gradient(#e2e8f0_1.2px,transparent_1.2px)] [background-size:24px_24px]'
      }
    `}>
      
      {/* 2. MAIN DOCUMENT DISPLAY VIEWPORT */}
      <main className="flex-1 overflow-auto p-8 flex justify-center items-start outline-none" tabIndex={0}>
        <div className="relative flex flex-col items-center">
          
          {/* Dynamic Document simulated layout */}
          <HTMLViewer
            htmlContent={htmlContent}
            fileUrl={fileUrl}
            fileType={fileType}
            settings={settings}
            updateSettings={updateSettings}
            strokes={strokes}
            onStrokesChange={setStrokes}
            zoom={zoom}
            onHeightDetected={setDocumentHeight}
            documentHeight={documentHeight}
            reloadKey={reloadKey}
          />

          {/* Prompt indicating drawing state when pen tool is equipped */}
          {settings.selectedTool === 'pen' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-12 bg-blue-500 text-white font-sans font-bold text-xs px-4 py-1.5 rounded-full shadow-lg border border-blue-400 flex items-center gap-2"
            >
              <Sparkles size={13} />
              <span>Sketch Overlay Equipped — Drawings fade after 10s</span>
            </motion.div>
          )}

          {/* Prompt indicating eraser state */}
          {settings.selectedTool === 'eraser' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-12 bg-rose-500 text-white font-sans font-bold text-xs px-4 py-1.5 rounded-full shadow-lg border border-rose-400 flex items-center gap-2"
            >
              <Info size={13} />
              <span>Eraser Tool Active — Hover and click/drag to delete stroke clusters</span>
            </motion.div>
          )}
        </div>
      </main>

      {/* 3. PREMIUM FLOATING FLOATS & TOOLBARS */}
      
      {/* Dynamic Glass Toolbar */}
      <Toolbar
        settings={settings}
        updateSettings={updateSettings}
        onClear={() => setStrokes([])}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
        onReload={() => setReloadKey((prev) => prev + 1)}
        toggleColorPicker={() => setShowColorPicker(!showColorPicker)}
        showColorPicker={showColorPicker}
        toggleSettingsPanel={() => setShowSettingsPanel(!showSettingsPanel)}
        showSettingsPanel={showSettingsPanel}
        isDrawingActive={strokes.length > 0}
      />

      {/* Floating Color Picker aligned dynamically with the drag position */}
      <AnimatePresence>
        {showColorPicker && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            transition={{ duration: 0.15 }}
            style={getColorPickerStyles()}
            className="z-[1005]"
          >
            <ColorPicker
              selectedColor={settings.selectedColor}
              opacity={settings.opacity}
              onChange={(color, opacity) => updateSettings({ selectedColor: color, opacity })}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right Drawer Config & Library Panel */}
      <AnimatePresence>
        {showSettingsPanel && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="z-[1008]"
          >
            <SettingsPanel
              settings={settings}
              updateSettings={updateSettings}
              onSelectSample={(content, name, url, type) => {
                // If there's an existing custom file Blob URL, revoke it to avoid memory leaks
                if (fileUrl && fileUrl.startsWith('blob:')) {
                  URL.revokeObjectURL(fileUrl);
                }
                
                if (url) {
                  setFileUrl(url);
                  setFileType(type || 'html');
                  setHtmlContent(''); // Clear static HTML content
                } else {
                  setFileUrl(null);
                  setFileType('html');
                  setHtmlContent(content);
                }
                setActiveFileName(name);
                setStrokes([]); // Clear existing inks to fit new document coordinate grids
              }}
              onClose={() => setShowSettingsPanel(false)}
              onResetSettings={handleResetSettings}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* System Guide Interactive Modal */}
      <AnimatePresence>
        {showGuideModal && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[1050] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-blue-500 text-white p-2 rounded-lg">
                    <HelpCircle size={18} />
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wider">WebPen System Shortcuts</h3>
                </div>
                <button 
                  onClick={() => setShowGuideModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
                <p>Equip your workspace with our built-in premium presentation keyboard shortcuts:</p>
                
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Equip Pen</span>
                    <kbd className="px-2 py-0.5 text-[10px] bg-slate-200 dark:bg-slate-800 rounded font-mono font-bold">P</kbd>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Equip Eraser</span>
                    <kbd className="px-2 py-0.5 text-[10px] bg-slate-200 dark:bg-slate-800 rounded font-mono font-bold">E</kbd>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Equip Cursor</span>
                    <kbd className="px-2 py-0.5 text-[10px] bg-slate-200 dark:bg-slate-800 rounded font-mono font-bold">V</kbd>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Dismiss Panel</span>
                    <kbd className="px-2 py-0.5 text-[10px] bg-slate-200 dark:bg-slate-800 rounded font-mono font-bold">ESC</kbd>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Zoom In</span>
                    <kbd className="px-2 py-0.5 text-[10px] bg-slate-200 dark:bg-slate-800 rounded font-mono font-bold">Ctrl +</kbd>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Zoom Out</span>
                    <kbd className="px-2 py-0.5 text-[10px] bg-slate-200 dark:bg-slate-800 rounded font-mono font-bold">Ctrl -</kbd>
                  </div>
                </div>

                <div className="p-3 bg-blue-500/5 rounded-xl border border-blue-500/10 text-[11px] leading-relaxed mt-2 text-slate-600 dark:text-slate-400">
                  <strong>Drawing scrolls with HTML:</strong> When drawing, scroll coordinates are preserved. Switch to <strong>Cursor (V)</strong> at any time to interact with links, select text, or scroll the document itself!
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button 
                  onClick={() => setShowGuideModal(false)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors shadow-md shadow-blue-500/10"
                >
                  Got It!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
