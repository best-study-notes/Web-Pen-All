/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { 
  X, FileText, Upload, Sliders, Play, Trash2, 
  Monitor, Info, Clock, Zap, Check, HelpCircle, Globe, Layers
} from 'lucide-react';
import { WebPenSettings, ToolbarDockPosition } from '../types';

interface SettingsPanelProps {
  settings: WebPenSettings;
  updateSettings: (newSettings: Partial<WebPenSettings>) => void;
  onSelectSample: (htmlContent: string, fileName: string, fileUrl?: string | null, fileType?: 'html' | 'pdf') => void;
  onClose: () => void;
  onResetSettings: () => void;
}

export default function SettingsPanel({
  settings,
  updateSettings,
  onSelectSample,
  onClose,
  onResetSettings,
}: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<'files' | 'config' | 'guide'>('files');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [webUrl, setWebUrl] = useState('');

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!webUrl.trim()) return;

    let formattedUrl = webUrl.trim();
    // Prepends protocol if missing
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }

    const proxiedUrl = `/api/proxy?url=${encodeURIComponent(formattedUrl)}`;
    onSelectSample('', formattedUrl, proxiedUrl, 'html');
    updateSettings({ lastFolder: formattedUrl });
    onClose();
  };

  const handleShortcutLoad = (url: string, name: string) => {
    const proxiedUrl = `/api/proxy?url=${encodeURIComponent(url)}`;
    onSelectSample('', name, proxiedUrl, 'html');
    updateSettings({ lastFolder: name });
    onClose();
  };

  // Handle Drag & Drop File Upload
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleFile = (file: File) => {
    const isPdf = file.name.toLowerCase().endsWith('.pdf');
    const isHtml = file.name.toLowerCase().endsWith('.html') || file.name.toLowerCase().endsWith('.htm');
    
    if (!isHtml && !isPdf) {
      alert('Invalid file format. Please upload a valid .html, .htm or .pdf file.');
      return;
    }

    if (isHtml) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          onSelectSample(content, file.name, null, 'html');
          updateSettings({ lastFolder: file.name });
          onClose();
        }
      };
      reader.readAsText(file);
    } else {
      // Create a local Blob URL for PDF.
      const objectUrl = URL.createObjectURL(file);
      onSelectSample('', file.name, objectUrl, 'pdf');
      updateSettings({ lastFolder: file.name });
      onClose();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 z-[1010] flex flex-col bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden font-sans">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-1.5 rounded-lg">
            <Sliders size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wide">WebPen Config Panel</h2>
            <p className="text-[10px] text-slate-400 font-mono">STABILITY ENGINE v1.0.4</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 text-xs font-semibold px-2 bg-slate-50/30 dark:bg-slate-900/10">
        <button
          onClick={() => setActiveTab('files')}
          className={`flex-1 py-3 text-center border-b-2 transition-all ${activeTab === 'files' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          HTML Library
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`flex-1 py-3 text-center border-b-2 transition-all ${activeTab === 'config' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          Ink Settings
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex-1 py-3 text-center border-b-2 transition-all ${activeTab === 'guide' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          System Guide
        </button>
      </div>

      {/* Main Panel Content (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        
        {/* TAB 1: HTML FILE MANAGEMENT */}
        {activeTab === 'files' && (
          <div className="space-y-4">
            
            {/* Upload Area */}
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Import Document</div>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2
                  ${isDragOver 
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' 
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-900/60'
                  }
                `}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".html,.htm,.pdf" 
                  className="hidden" 
                />
                <Upload size={24} className="text-slate-400 dark:text-slate-500" />
                <div>
                  <span className="font-semibold text-xs text-blue-500 hover:underline">Click to browse</span> or drag & drop
                </div>
                <div className="text-[10px] text-slate-400 font-mono">HTML, HTM or PDF document formats</div>
              </div>
            </div>

            {/* Load Website URL */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Globe size={11} className="text-blue-500" />
                Load Live Website URL
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                Open any live, interactive public website directly below our drawing overlay.
              </p>
              
              <form onSubmit={handleUrlSubmit} className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="e.g. example.com"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
                >
                  Load
                </button>
              </form>

              {/* URL Quick Shortcuts */}
              <div className="space-y-1.5">
                <div className="text-[9px] font-semibold text-slate-400">Embeddable Web Tools & Map Shortcuts:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleShortcutLoad('https://www.openstreetmap.org/export/embed.html?bbox=-122.43%2C37.76%2C-122.41%2C37.78&layer=mapnik', 'OpenStreetMap - Live Map')}
                    className="px-2 py-1 text-[10px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded hover:border-blue-500 transition-colors"
                  >
                    🗺️ OpenStreetMap
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShortcutLoad('https://archive.org/', 'Internet Archive')}
                    className="px-2 py-1 text-[10px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded hover:border-blue-500 transition-colors"
                  >
                    🏛️ Archive.org
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShortcutLoad('https://www.wikipedia.org/', 'Wikipedia Web Portal')}
                    className="px-2 py-1 text-[10px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded hover:border-blue-500 transition-colors"
                  >
                    📖 Wikipedia
                  </button>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[9px] text-emerald-600 dark:text-emerald-400 leading-normal">
                ⚡ <span className="font-semibold">Secure Full Proxy Active:</span> All websites (including those with strict X-Frame-Options or CORS blocks) are automatically fetched by our backend proxy. Switch to <strong>Screen Glass</strong> drawing mode to scroll through larger pages!
              </div>
            </div>



            {/* Loaded Indicator */}
            {settings.lastFolder && (
              <div className="p-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Active File</div>
                <div className="font-mono text-xs text-slate-600 dark:text-slate-300 truncate font-semibold">{settings.lastFolder}</div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: INK & CANVAS CONFIGURATIONS */}
        {activeTab === 'config' && (
          <div className="space-y-5">
            
            {/* Ink Decay setting */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase flex items-center gap-1.5">
                  <Clock size={13} className="text-blue-500" />
                  Ink Decay Timer
                </span>
                <span className="font-mono text-xs font-bold text-blue-500">{(settings.fadeDurationMs / 1000).toFixed(0)} Seconds</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">Configure how long stroke marks remain fully visible on top of the HTML before smoothly dissolving.</p>
              <input 
                type="range" min="2000" max="30000" step="1000" value={settings.fadeDurationMs} 
                onChange={(e) => updateSettings({ fadeDurationMs: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg accent-blue-500 appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>2s (Rapid)</span>
                <span>10s (Premium Default)</span>
                <span>30s (Extended)</span>
              </div>
            </div>

            {/* Document Width/Zoom Sizing */}
            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase flex items-center gap-1.5">
                  <Monitor size={13} className="text-blue-500" />
                  Screen Simulation Width
                </span>
                <span className="font-mono text-xs font-bold text-blue-500">{settings.documentWidth.toUpperCase()}</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">Select the simulated display resolution of the document viewport overlay.</p>
              
              <div className="grid grid-cols-5 gap-1 pt-1">
                {(['fluid', '1440px', '1200px', '768px', '375px'] as const).map((widthVal) => (
                  <button
                    key={widthVal}
                    onClick={() => updateSettings({ documentWidth: widthVal })}
                    className={`py-1 text-[9px] font-bold rounded border uppercase tracking-wider transition-colors
                      ${settings.documentWidth === widthVal
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400'
                      }
                    `}
                  >
                    {widthVal.replace('px', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Target Frame Rate */}
            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase flex items-center gap-1.5">
                  <Zap size={13} className="text-blue-500" />
                  Drawing Frame Rate Limit
                </span>
                <span className="font-mono text-xs font-bold text-blue-500">{settings.targetFps} FPS</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">Restrict target canvas loops to adapt to your GPU display sync refresh rates.</p>
              
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {([60, 120, 144] as const).map((fps) => (
                  <button
                    key={fps}
                    onClick={() => updateSettings({ targetFps: fps })}
                    className={`py-1.5 text-xs font-bold rounded-lg border font-mono transition-colors
                      ${settings.targetFps === fps
                        ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }
                    `}
                  >
                    {fps} Hz
                  </button>
                ))}
              </div>
            </div>

            {/* Cursor Customization settings */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase flex items-center gap-1.5">
                  <span className="text-blue-500">🎯</span>
                  Drawing Cursor Style
                </span>
                <span className="font-mono text-[9px] bg-blue-500/10 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded uppercase font-bold font-sans">Options</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal font-sans">Choose the shape/icon representing your brush pointer while sketching on the page.</p>
              
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {[
                  { id: 'colored-dot', name: 'Solid Dot', icon: '🔴' },
                  { id: 'precision-circle', name: 'Hollow Circle', icon: '⭕' },
                  { id: 'plus', name: 'Precision Plus', icon: '➕' },
                  { id: 'pencil', name: 'Pencil Tip', icon: '✏️' },
                  { id: 'brush-tip', name: 'Paint Brush', icon: '🖌️' },
                  { id: 'square-outline', name: 'Square Outline', icon: '⬜' },
                  { id: 'normal', name: 'Normal PC', icon: '🖱️' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updateSettings({ cursorStyle: mode.id as any })}
                    className={`py-2 px-2.5 rounded-lg border text-left transition-colors flex items-center gap-1.5
                      ${settings.cursorStyle === mode.id
                        ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }
                    `}
                  >
                    <span className="text-xs">{mode.icon}</span>
                    <span className="text-[9px] font-bold leading-none font-sans">{mode.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Drawing Mode settings */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase flex items-center gap-1.5">
                  <Layers size={13} className="text-blue-500" />
                  Drawing Overlay Mode
                </span>
                <span className="font-mono text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded uppercase font-bold font-sans">Active</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal font-sans">Choose how drawings are layered relative to scrollable web pages or PDFs.</p>
              
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ canvasMode: 'document' });
                  }}
                  className={`py-2 px-2.5 rounded-lg border text-left transition-colors flex flex-col gap-1
                    ${settings.canvasMode === 'document'
                      ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }
                  `}
                >
                  <span className="text-[10px] font-bold font-sans">📄 Page-Lock</span>
                  <span className="text-[8px] text-slate-400 leading-normal">Locked to the page scroll. Best for small templates.</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ canvasMode: 'viewport' });
                  }}
                  className={`py-2 px-2.5 rounded-lg border text-left transition-colors flex flex-col gap-1
                    ${settings.canvasMode === 'viewport'
                      ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }
                  `}
                >
                  <span className="text-[10px] font-bold font-sans">📺 Screen Glass</span>
                  <span className="text-[8px] text-slate-400 leading-normal">Fixed overlay. Best for large 200+ page files and websites.</span>
                </button>
              </div>
            </div>

            {/* Reset Panel */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button 
                onClick={onResetSettings}
                className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-500 border border-rose-200 dark:border-rose-950 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Trash2 size={12} />
                Reset Defaults
              </button>
            </div>

          </div>
        )}

        {/* TAB 3: SYSTEM GUIDE / ABOUT */}
        {activeTab === 'guide' && (
          <div className="space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            
            <div className="p-3 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 rounded-xl space-y-1.5 text-slate-700 dark:text-slate-300">
              <div className="font-bold flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                <HelpCircle size={14} />
                WebPen Presentation Suite
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">
                WebPen is engineered specifically for presenters, educators, designers, and software engineers to seamlessly sketch and highlight coordinates on live HTML documents without permanently editing files.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-700 dark:text-slate-200 uppercase text-[10px] tracking-wider flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full" />
                Disappearing Ink Loops
              </h4>
              <p className="text-[11px]">
                Every brush stroke possesses an independent decay timer initialized when the line is drawn. It remains solid and then transitions through a 2-second linear opacity fade-out before completely freeing browser memory allocations. No sketches are saved locally or sent to external servers, securing confidential document annotations.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-700 dark:text-slate-200 uppercase text-[10px] tracking-wider flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full" />
                Calligraphic Pressure
              </h4>
              <p className="text-[11px]">
                Features a pressure-ready drawing engine: on pressure-sensitive hardware (Apple Pencil, Surface Pen, Wacom styluses), standard pointer pressures dynamically shape widths. For standard mouse cursors, WebPen calculates speed-based velocity calligraphies — drawing quickly produces fine, thin lines, while steady movements anchor heavier strokes.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-700 dark:text-slate-200 uppercase text-[10px] tracking-wider flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full" />
                High DPI & Zoom Synchronization
              </h4>
              <p className="text-[11px]">
                By anchoring drawing stroke coordinate parameters relative to the unscaled base HTML document space (Document-Coordinate System), sketches maintain perfect alignment. Zoom changes or window resizes instantly realign overlapping canvases at crisp 4K Retina pixel densities with zero pixel-aliasing issues.
              </p>
            </div>

          </div>
        )}

      </div>

      {/* Footer Info */}
      <div className="p-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-[10px] font-mono text-center text-slate-400 flex items-center justify-center gap-1.5">
        <span>WebPen Premium v1.0.0</span>
        <span>•</span>
        <span>Zero Storage Annotations</span>
      </div>

    </div>
  );
}
