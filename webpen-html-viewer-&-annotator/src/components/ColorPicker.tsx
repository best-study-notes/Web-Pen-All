/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Plus, Heart, RotateCcw, Paintbrush, Sliders, Palette, Check } from 'lucide-react';
import { PresetColor } from '../types';

// Helper: Hex to RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

// Helper: RGB to Hex
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => {
    const hexStr = Math.max(0, Math.min(255, Math.round(c))).toString(16);
    return hexStr.length === 1 ? '0' + hexStr : hexStr;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Helper: RGB to HSL
export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// Helper: HSL to RGB
export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360;
  s /= 100;
  l /= 100;
  let r = l;
  let g = l;
  let b = l;

  if (s !== 0) {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

const MATERIAL_PRESETS: PresetColor[] = [
  { hex: '#ef4444', name: 'Material Red' },
  { hex: '#f97316', name: 'Material Orange' },
  { hex: '#f59e0b', name: 'Material Amber' },
  { hex: '#eab308', name: 'Material Yellow' },
  { hex: '#22c55e', name: 'Material Green' },
  { hex: '#10b981', name: 'Material Emerald' },
  { hex: '#06b6d4', name: 'Material Cyan' },
  { hex: '#3b82f6', name: 'Material Blue' },
  { hex: '#6366f1', name: 'Material Indigo' },
  { hex: '#8b5cf6', name: 'Material Purple' },
  { hex: '#ec4899', name: 'Material Pink' },
  { hex: '#f43f5e', name: 'Material Rose' },
  { hex: '#000000', name: 'Absolute Black' },
  { hex: '#64748b', name: 'Slate Gray' },
  { hex: '#ffffff', name: 'Pure White' },
];

interface ColorPickerProps {
  selectedColor: string;
  opacity: number;
  onChange: (color: string, opacity: number) => void;
}

export default function ColorPicker({ selectedColor, opacity, onChange }: ColorPickerProps) {
  const [activeTab, setActiveTab] = useState<'presets' | 'sliders'>('presets');
  const [hexInput, setHexInput] = useState(selectedColor);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('webpen_favorites');
    return saved ? JSON.parse(saved) : ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#ffffff'];
  });
  const [recents, setRecents] = useState<string[]>(() => {
    const saved = localStorage.getItem('webpen_recents');
    return saved ? JSON.parse(saved) : ['#ef4444', '#3b82f6', '#22c55e'];
  });

  // Track RGB and HSL state derived from selectedColor
  const rgb = hexToRgb(selectedColor) || { r: 239, g: 68, b: 68 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  useEffect(() => {
    setHexInput(selectedColor);
    // Add to recents automatically if color changes and is not in recents (limit to 10)
    if (selectedColor) {
      setRecents((prev) => {
        const filtered = prev.filter((c) => c.toLowerCase() !== selectedColor.toLowerCase());
        const updated = [selectedColor, ...filtered].slice(0, 10);
        localStorage.setItem('webpen_recents', JSON.stringify(updated));
        return updated;
      });
    }
  }, [selectedColor]);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHexInput(val);
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      onChange(val, opacity);
    }
  };

  const handleRgbChange = (channel: 'r' | 'g' | 'b', value: number) => {
    const updatedRgb = { ...rgb, [channel]: value };
    const hex = rgbToHex(updatedRgb.r, updatedRgb.g, updatedRgb.b);
    onChange(hex, opacity);
  };

  const handleHslChange = (channel: 'h' | 's' | 'l', value: number) => {
    const updatedHsl = { ...hsl, [channel]: value };
    const convertedRgb = hslToRgb(updatedHsl.h, updatedHsl.s, updatedHsl.l);
    const hex = rgbToHex(convertedRgb.r, convertedRgb.g, convertedRgb.b);
    onChange(hex, opacity);
  };

  const toggleFavorite = () => {
    setFavorites((prev) => {
      let updated: string[];
      if (prev.includes(selectedColor)) {
        updated = prev.filter((c) => c !== selectedColor);
      } else {
        updated = [...prev, selectedColor];
      }
      localStorage.setItem('webpen_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const isFavorite = favorites.includes(selectedColor);

  return (
    <div id="webpen-color-picker" className="flex flex-col gap-4 p-4 rounded-xl bg-white/70 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xl w-68 select-none">
      
      {/* Top Preview Section */}
      <div className="flex items-center gap-3">
        <div 
          className="relative w-12 h-12 rounded-lg border border-slate-300 dark:border-slate-700 shadow-inner flex-shrink-0"
          style={{
            background: `linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)`,
            backgroundSize: '10px 10px',
            backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px'
          }}
        >
          <div 
            className="absolute inset-0 rounded-lg transition-colors duration-150"
            style={{ backgroundColor: selectedColor, opacity: opacity }}
          />
        </div>
        
        <div className="flex flex-col flex-grow min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-sans">BRUSH INK</span>
            <button 
              onClick={toggleFavorite}
              className={`p-1 rounded-md transition-all ${isFavorite ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            >
              <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>
          <input 
            type="text" 
            value={hexInput}
            onChange={handleHexChange}
            className="font-mono text-sm font-semibold tracking-wider text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-500 w-28 uppercase"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('presets')}
          className={`flex-1 py-1.5 flex items-center justify-center gap-1.5 border-b-2 transition-all ${activeTab === 'presets' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          <Palette size={13} />
          Presets
        </button>
        <button
          onClick={() => setActiveTab('sliders')}
          className={`flex-1 py-1.5 flex items-center justify-center gap-1.5 border-b-2 transition-all ${activeTab === 'sliders' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          <Sliders size={13} />
          Sliders
        </button>
      </div>

      {/* Tab Contents */}
      <div className="min-h-36">
        {activeTab === 'presets' ? (
          <div className="flex flex-col gap-3">
            {/* Presets Grid */}
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Material Palette</div>
              <div className="grid grid-cols-5 gap-1.5">
                {MATERIAL_PRESETS.map((p) => (
                  <button
                    key={p.hex}
                    onClick={() => onChange(p.hex, opacity)}
                    className="relative w-8 h-8 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 transition-transform active:scale-95 group hover:scale-105"
                    style={{ backgroundColor: p.hex }}
                    title={p.name}
                  >
                    {selectedColor.toLowerCase() === p.hex.toLowerCase() && (
                      <span className="absolute inset-0 flex items-center justify-center text-white mix-blend-difference drop-shadow-md">
                        <Check size={14} className="stroke-[3]" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Favorites Section */}
            {favorites.length > 0 && (
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Favorite Colors</div>
                <div className="flex flex-wrap gap-1.5">
                  {favorites.map((favHex) => (
                    <button
                      key={favHex}
                      onClick={() => onChange(favHex, opacity)}
                      className="relative w-6 h-6 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 transition-transform active:scale-95 hover:scale-105"
                      style={{ backgroundColor: favHex }}
                    >
                      {selectedColor.toLowerCase() === favHex.toLowerCase() && (
                        <span className="absolute inset-0 flex items-center justify-center text-white mix-blend-difference">
                          <Check size={11} className="stroke-[3]" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 text-xs">
            {/* RGB Channels */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[10px] text-slate-400 font-bold uppercase">
                <span>RGB Sliders</span>
                <span className="text-slate-600 dark:text-slate-300">R{rgb.r} G{rgb.g} B{rgb.b}</span>
              </div>
              
              {/* R Slider */}
              <div className="flex items-center gap-2">
                <span className="w-4 font-bold text-red-500 font-sans">R</span>
                <input 
                  type="range" min="0" max="255" value={rgb.r} 
                  onChange={(e) => handleRgbChange('r', parseInt(e.target.value))}
                  className="flex-grow accent-red-500 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* G Slider */}
              <div className="flex items-center gap-2">
                <span className="w-4 font-bold text-green-500 font-sans">G</span>
                <input 
                  type="range" min="0" max="255" value={rgb.g} 
                  onChange={(e) => handleRgbChange('g', parseInt(e.target.value))}
                  className="flex-grow accent-green-500 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* B Slider */}
              <div className="flex items-center gap-2">
                <span className="w-4 font-bold text-blue-500 font-sans">B</span>
                <input 
                  type="range" min="0" max="255" value={rgb.b} 
                  onChange={(e) => handleRgbChange('b', parseInt(e.target.value))}
                  className="flex-grow accent-blue-500 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>

            {/* HSL Channels */}
            <div className="space-y-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between font-mono text-[10px] text-slate-400 font-bold uppercase">
                <span>HSL Sliders</span>
                <span className="text-slate-600 dark:text-slate-300">H{hsl.h}° S{hsl.s}% L{hsl.l}%</span>
              </div>

              {/* H Slider */}
              <div className="flex items-center gap-2">
                <span className="w-4 font-bold text-slate-500 font-sans">H</span>
                <input 
                  type="range" min="0" max="360" value={hsl.h} 
                  onChange={(e) => handleHslChange('h', parseInt(e.target.value))}
                  className="flex-grow h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)'
                  }}
                />
              </div>

              {/* S Slider */}
              <div className="flex items-center gap-2">
                <span className="w-4 font-bold text-slate-500 font-sans">S</span>
                <input 
                  type="range" min="0" max="100" value={hsl.s} 
                  onChange={(e) => handleHslChange('s', parseInt(e.target.value))}
                  className="flex-grow accent-blue-500 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* L Slider */}
              <div className="flex items-center gap-2">
                <span className="w-4 font-bold text-slate-500 font-sans">L</span>
                <input 
                  type="range" min="0" max="100" value={hsl.l} 
                  onChange={(e) => handleHslChange('l', parseInt(e.target.value))}
                  className="flex-grow accent-blue-500 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Opacity Slider */}
      <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex justify-between font-sans text-[10px] text-slate-400 font-bold uppercase">
          <span>Brush Opacity</span>
          <span>{Math.round(opacity * 100)}%</span>
        </div>
        <div className="flex items-center gap-2">
          <Paintbrush size={14} className="text-slate-400" />
          <input 
            type="range" min="0" max="100" value={Math.round(opacity * 100)} 
            onChange={(e) => onChange(selectedColor, parseInt(e.target.value) / 100)}
            className="flex-grow accent-blue-500 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      {/* Recent Colors */}
      {recents.length > 0 && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            <RotateCcw size={10} />
            <span>Recent Colors</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {recents.map((recentHex, idx) => (
              <button
                key={`${recentHex}-${idx}`}
                onClick={() => onChange(recentHex, opacity)}
                className="w-5 h-5 rounded border border-slate-200 dark:border-slate-800 shadow-sm hover:scale-105 active:scale-95 transition-transform"
                style={{ backgroundColor: recentHex }}
                title={recentHex}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
