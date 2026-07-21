/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import DrawingCanvas from './DrawingCanvas';
import { Stroke, WebPenSettings } from '../types';
import { Layers, Monitor, Eye, HelpCircle } from 'lucide-react';

interface HTMLViewerProps {
  htmlContent: string;
  fileUrl: string | null;
  fileType: 'html' | 'pdf';
  settings: WebPenSettings;
  updateSettings: (newSettings: Partial<WebPenSettings>) => void;
  strokes: Stroke[];
  onStrokesChange: (strokes: Stroke[]) => void;
  zoom: number;
  onHeightDetected: (height: number) => void;
  documentHeight: number;
  reloadKey: number;
}

export default function HTMLViewer({
  htmlContent,
  fileUrl,
  fileType,
  settings,
  updateSettings,
  strokes,
  onStrokesChange,
  zoom,
  onHeightDetected,
  documentHeight,
  reloadKey,
}: HTMLViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  // Get document width based on settings simulation widths
  const getSimulatedWidth = (): number => {
    switch (settings.documentWidth) {
      case 'fluid': return 1200; // default layout fallback
      case '1440px': return 1440;
      case '1200px': return 1200;
      case '768px': return 768;
      case '375px': return 375;
      default: return 1200;
    }
  };

  const documentWidth = getSimulatedWidth();
  const isViewportMode = settings.canvasMode === 'viewport';

  // Fixed viewport height for infinite pages and complex website frames
  const VIEWPORT_HEIGHT = 850;
  const activeHeight = isViewportMode ? VIEWPORT_HEIGHT : documentHeight;

  // Robust height calculation
  const measureHeight = () => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    if (fileType === 'pdf') {
      // PDF documents render perfectly on a comfortable container canvas height
      const targetPdfHeight = isViewportMode ? VIEWPORT_HEIGHT : 4500;
      if (documentHeight !== targetPdfHeight) {
        onHeightDetected(targetPdfHeight);
      }
      return;
    }

    try {
      const doc = iframe.contentDocument || (iframe.contentWindow ? iframe.contentWindow.document : null);
      if (!doc) return;

      const body = doc.body;
      const html = doc.documentElement;
      if (!body) return;

      // Adjust styles depending on drawing canvas mode to prevent/enable internal scrollbars
      if (isViewportMode) {
        if (body.style.overflow !== 'auto') {
          body.style.overflow = 'auto';
          body.style.margin = '0';
          body.style.padding = '0';
          body.style.height = '100%';
        }
      } else {
        if (body.style.overflow !== 'hidden') {
          body.style.overflow = 'hidden';
          body.style.margin = '0';
          body.style.padding = '0';
          body.style.minHeight = '100vh';
        }
      }

      // Inject responsive image support styles
      if (doc.head && !doc.getElementById('webpen-iframe-styles')) {
        const style = doc.createElement('style');
        style.id = 'webpen-iframe-styles';
        style.innerHTML = `
          img {
            max-width: 100% !important;
            height: auto !important;
          }
          body {
            font-family: 'Inter', system-ui, sans-serif;
            box-sizing: border-box;
          }
        `;
        doc.head.appendChild(style);
      }

      // In viewport mode, we don't resize the outer canvas container dynamically
      if (isViewportMode) return;

      let calculatedHeight = Math.max(
        800, // Safe minimum height so it is never clipped to 0 or 100px
        body.scrollHeight,
        body.offsetHeight,
        html.clientHeight,
        html.scrollHeight,
        html.offsetHeight
      );

      // CRITICAL: Protect against gigantic documents (like 200 pages) from crashing browser canvas memory
      const MAX_SAFE_CANVAS_HEIGHT = 9000;
      if (calculatedHeight > MAX_SAFE_CANVAS_HEIGHT) {
        calculatedHeight = MAX_SAFE_CANVAS_HEIGHT;
      }

      // Prevent infinite state loops by checking threshold differences
      if (Math.abs(documentHeight - calculatedHeight) > 10) {
        onHeightDetected(calculatedHeight);
      }
    } catch (e) {
      // Catch cross-origin errors (e.g. loaded proxied website)
      const fallbackHeight = isViewportMode ? VIEWPORT_HEIGHT : 2000;
      if (documentHeight !== fallbackHeight) {
        onHeightDetected(fallbackHeight);
      }
    }
  };

  // Handle setting iframe style properties on load
  const handleIframeLoad = () => {
    measureHeight();
  };

  // Programmatic scroll-wheel forwarding: allows scrolling the iframe directly even when drawing overlay is blocked
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isViewportMode) {
      const iframe = iframeRef.current;
      if (iframe && iframe.contentWindow) {
        try {
          const doc = iframe.contentDocument || iframe.contentWindow.document;
          const scrollContainer = doc.documentElement || doc.body;
          if (scrollContainer) {
            scrollContainer.scrollTop += e.deltaY;
            scrollContainer.scrollLeft += e.deltaX;
          }
        } catch (err) {
          // Cross-origin fallback for proxied domains
          iframe.contentWindow.scrollBy(e.deltaX, e.deltaY);
        }
      }
    }
  };

  // Load iframe content imperatively once when document source changes
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    try {
      if (fileType === 'pdf' && fileUrl) {
        iframe.removeAttribute('srcdoc');
        iframe.src = '';
        setTimeout(() => {
          if (iframeRef.current) {
            iframeRef.current.src = fileUrl;
          }
        }, 30);
      } else if (fileUrl) {
        iframe.removeAttribute('srcdoc');
        iframe.src = '';
        setTimeout(() => {
          if (iframeRef.current) {
            iframeRef.current.src = fileUrl;
          }
        }, 30);
      } else {
        iframe.removeAttribute('src');
        const doc = iframe.contentDocument || (iframe.contentWindow ? iframe.contentWindow.document : null);
        if (doc) {
          doc.open();
          doc.write(htmlContent);
          doc.close();
        }
      }
      // Re-measure after setting content
      setTimeout(measureHeight, 50);
    } catch (e) {
      console.error("Failed to load iframe content:", e);
    }
  }, [htmlContent, fileUrl, fileType, reloadKey]);

  // Keep height perfectly synced when content changes or simulated width changes
  useEffect(() => {
    measureHeight();

    // Setup progressive timeouts to capture layout shift after images render
    const timer1 = setTimeout(measureHeight, 100);
    const timer2 = setTimeout(measureHeight, 500);
    const timer3 = setTimeout(measureHeight, 1500);
    const timer4 = setTimeout(measureHeight, 3000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [htmlContent, fileUrl, fileType, settings.documentWidth, settings.canvasMode, reloadKey]);

  // Automatically switch to viewport mode if a document size is exceptionally large (> 6000px)
  useEffect(() => {
    if (documentHeight > 6000 && !isViewportMode) {
      updateSettings({ canvasMode: 'viewport' });
    }
  }, [documentHeight]);

  return (
    <div className="flex flex-col items-center gap-3">
      
      {/* Dynamic Mode Controller HUD */}
      <div className="flex items-center gap-4 bg-slate-900/90 dark:bg-slate-950/95 backdrop-blur px-4 py-2.5 rounded-full border border-slate-800/80 shadow-xl text-xs font-sans text-white select-none z-[999] transition-all">
        <div className="flex items-center gap-2">
          {isViewportMode ? (
            <Monitor size={15} className="text-emerald-400 animate-pulse" />
          ) : (
            <Layers size={15} className="text-blue-400" />
          )}
          <span className="font-bold">
            Draw Mode: {isViewportMode ? 'Screen Glass Overlay (Scrollable)' : 'Document Lock Overlay'}
          </span>
        </div>
        
        <div className="h-4 w-[1px] bg-slate-800" />

        {/* Action Toggle Switch */}
        <button
          onClick={() => {
            updateSettings({ canvasMode: isViewportMode ? 'document' : 'viewport' });
            onStrokesChange([]); // Clear strokes to prevent coordinate shifts
          }}
          className="bg-blue-600 hover:bg-blue-500 text-[10px] font-extrabold uppercase tracking-wide px-3 py-1 rounded-full text-white transition-all shadow-md active:scale-95"
        >
          Switch to {isViewportMode ? 'Page Lock' : 'Screen Glass'}
        </button>

        {/* Help tooltip toggle */}
        <button
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onClick={() => setShowTooltip(!showTooltip)}
          className="text-slate-400 hover:text-slate-200 transition-colors"
        >
          <HelpCircle size={15} />
        </button>

        {showTooltip && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 w-72 bg-slate-950 border border-slate-800 p-3 rounded-xl shadow-2xl text-[11px] text-slate-300 leading-relaxed text-center z-[1000] font-normal">
            {isViewportMode ? (
              <span><strong>Screen Glass:</strong> Draw on screen like a glass pane. Supports 200+ pages of PDFs, HTMLs, or websites with smooth scroll-wheel navigation.</span>
            ) : (
              <span><strong>Document Lock:</strong> Draw directly locked onto the HTML document pages. Perfect for short forms, mockups, or single-page landing designs.</span>
            )}
          </div>
        )}
      </div>

      {/* Main Document Frame */}
      <div 
        id="webpen-viewport-container"
        className="relative shadow-2xl rounded-2xl border border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-950 transition-all duration-300 overflow-hidden"
        style={{
          // Visual viewport size scaled accurately by current zoom
          width: `${documentWidth * zoom}px`,
          height: `${activeHeight * zoom}px`,
        }}
        onWheel={handleWheel}
      >
        <div
          style={{
            // Set unscaled dimensions
            width: `${documentWidth}px`,
            height: `${activeHeight}px`,
            // Scaled from top-left origin to coordinate perfectly inside the parent viewport bounds
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          {/* Same-origin iframe rendering */}
          <iframe
            id="webpen-html-iframe"
            ref={iframeRef}
            onLoad={handleIframeLoad}
            className="w-full h-full border-none select-none"
            style={{
              pointerEvents: settings.selectedTool === 'cursor' ? 'auto' : 'none',
            }}
          />

          {/* Floating Drawing Canvas Overlay */}
          <DrawingCanvas
            settings={settings}
            strokes={strokes}
            onStrokesChange={onStrokesChange}
            width={documentWidth}
            height={activeHeight}
            zoom={zoom}
          />
        </div>
      </div>
    </div>
  );
}
