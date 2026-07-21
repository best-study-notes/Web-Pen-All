/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { Stroke, Point, WebPenSettings } from '../types';

// Symmetry helper removed per user request

interface DrawingCanvasProps {
  settings: WebPenSettings;
  strokes: Stroke[];
  onStrokesChange: (strokes: Stroke[]) => void;
  width: number; // original document width
  height: number; // original document height
  zoom: number; // current zoom scale
}

export default function DrawingCanvas({
  settings,
  strokes,
  onStrokesChange,
  width,
  height,
  zoom,
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Refs to avoid React state overhead inside fast pointer move events
  const isDrawingRef = useRef(false);
  const activePointsRef = useRef<Point[]>([]);
  const lastPointRef = useRef<{ x: number; y: number; time: number; pressure: number } | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const hoverPosRef = useRef<{ x: number; y: number } | null>(null);

  const dpr = window.devicePixelRatio || 1;

  // Initialize and size the canvas (only on actual layout size or device pixel ratio changes)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set internal bitmap sizing to support High-DPI / 4K Sharpness (decoupled from zoom!)
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    drawAll();
  }, [width, height, dpr]);

  // Redraw canvas whenever strokes or settings change
  useEffect(() => {
    drawAll();
  }, [strokes, settings.selectedColor, settings.penSize, settings.opacity, settings.theme]);

  // Main Drawing Call (draws all existing strokes + currently drawing active stroke + eraser preview)
  const drawAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear previous canvas viewport
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply scaling transform so we can draw in unscaled document coordinates (0 to width)
    ctx.save();
    ctx.scale(dpr, dpr);

    const now = Date.now();

    // Render historical strokes with smooth timer fade
    strokes.forEach((stroke) => {
      const age = now - stroke.createdAt;
      if (age >= settings.fadeDurationMs) return; // Expired, will be pruned

      // Calculate smooth fade-out opacity over the last 2 seconds of its life
      let strokeOpacity = stroke.opacity;
      const fadeStart = Math.max(0, settings.fadeDurationMs - 2000);
      if (age > fadeStart) {
        const fadeFraction = (age - fadeStart) / 2000;
        strokeOpacity = stroke.opacity * Math.max(0, 1 - fadeFraction);
      }

      drawStroke(ctx, stroke.points, strokeOpacity, stroke.color, stroke.size);
    });

    // Render current active drawing stroke in real-time
    if (isDrawingRef.current && activePointsRef.current.length > 0 && settings.selectedTool === 'pen') {
      drawStroke(ctx, activePointsRef.current, settings.opacity, settings.selectedColor, settings.penSize);
    }

    // Render Eraser Cursor Hover Preview (Dotted Indicator)
    const hoverPos = hoverPosRef.current;
    if (hoverPos && settings.selectedTool === 'eraser' && !isDrawingRef.current) {
      ctx.beginPath();
      ctx.arc(hoverPos.x, hoverPos.y, settings.eraserSize / 2, 0, Math.PI * 2);
      ctx.strokeStyle = settings.theme === 'dark' ? 'rgba(239, 68, 68, 0.7)' : 'rgba(239, 68, 68, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]); // Reset
    }

    ctx.restore();
  };

  // Helper to render smooth quadratic Bezier curve strokes
  const drawStroke = (
    ctx: CanvasRenderingContext2D,
    points: Point[],
    opacity: number,
    color: string,
    brushSize: number
  ) => {
    if (points.length === 0) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;

    // Fast path: very few points
    if (points.length < 3) {
      ctx.beginPath();
      const pt = points[0];
      const segmentWidth = brushSize * (0.4 + 1.2 * (pt.pressure ?? 0.5));
      ctx.lineWidth = segmentWidth;
      ctx.moveTo(pt.x, pt.y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
    } else {
      // Premium Multi-Segment Variable Pressure Rendering using Quadratic Bezier curves
      for (let i = 1; i < points.length - 1; i++) {
        ctx.beginPath();
        const pPrev = points[i - 1];
        const pCurr = points[i];
        const pNext = points[i + 1];

        // Midpoints
        const xc1 = (pPrev.x + pCurr.x) / 2;
        const yc1 = (pPrev.y + pCurr.y) / 2;
        const xc2 = (pCurr.x + pNext.x) / 2;
        const yc2 = (pCurr.y + pNext.y) / 2;

        // Apply pressure sensitivity (0.4 to 1.6 scale range of default size)
        const segmentPressure = pCurr.pressure ?? 0.5;
        ctx.lineWidth = brushSize * (0.4 + 1.2 * segmentPressure);

        ctx.moveTo(xc1, yc1);
        ctx.quadraticCurveTo(pCurr.x, pCurr.y, xc2, yc2);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  // High FPS Animation Redraw Loop
  // Automatically shuts down when there are no strokes fading to preserve CPU/RAM
  useEffect(() => {
    const renderLoop = () => {
      const now = Date.now();
      
      // Determine if we have strokes that are currently fading or about to decay
      const activeStrokes = strokes.filter((s) => now - s.createdAt < settings.fadeDurationMs);
      
      // If strokes have expired, prune them from the React parent state
      if (activeStrokes.length !== strokes.length) {
        onStrokesChange(activeStrokes);
      }

      drawAll();

      // Continue loop only if we have active strokes fading or we are currently sketching
      if (activeStrokes.length > 0 || isDrawingRef.current) {
        animationFrameIdRef.current = requestAnimationFrame(renderLoop);
      } else {
        // Halt loop
        animationFrameIdRef.current = null;
      }
    };

    // Trigger loop start if there are strokes or user is sketching, and loop is not active
    if ((strokes.length > 0 || isDrawingRef.current) && !animationFrameIdRef.current) {
      animationFrameIdRef.current = requestAnimationFrame(renderLoop);
    }

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
      }
    };
  }, [strokes, settings.fadeDurationMs, settings.selectedTool, zoom]);

  // Translate Screen Client Coordinates to Local Unscaled Document Coordinates
  const getDocumentCoords = (clientX: number, clientY: number): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) / zoom;
    const y = (clientY - rect.top) / zoom;
    return { x, y };
  };

  // POINTER DOWN HANDLER
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (settings.selectedTool === 'cursor') return; // Do nothing if pointer interaction tool selected

    const coords = getDocumentCoords(e.clientX, e.clientY);
    
    // Check for stylus pointer pressure or prepare speed simulation
    const initialPressure = e.pointerType === 'pen' ? e.pressure : 0.5;

    isDrawingRef.current = true;
    activePointsRef.current = [
      { x: coords.x, y: coords.y, pressure: initialPressure }
    ];

    lastPointRef.current = {
      x: coords.x,
      y: coords.y,
      time: Date.now(),
      pressure: initialPressure,
    };

    // Eraser down acts immediately
    if (settings.selectedTool === 'eraser') {
      eraseStrokesAt(coords.x, coords.y);
    } else {
      // Redraw canvas with the initial point
      drawAll();
    }
    
    e.preventDefault();
  };

  // POINTER MOVE HANDLER
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getDocumentCoords(e.clientX, e.clientY);
    hoverPosRef.current = { x: coords.x, y: coords.y };

    if (!isDrawingRef.current) {
      // Just redraw hover cursor preview for Eraser
      if (settings.selectedTool === 'eraser') {
        drawAll();
      }
      return;
    }

    const now = Date.now();
    const lastPoint = lastPointRef.current;

    let pressure = 0.5;
    if (e.pointerType === 'pen') {
      // Real physical stylus hardware pressure
      pressure = e.pressure;
    } else if (lastPoint) {
      // Velocity-based Calligraphic Brush Simulator for Mouse / standard touch
      const dist = Math.sqrt(Math.pow(coords.x - lastPoint.x, 2) + Math.pow(coords.y - lastPoint.y, 2));
      const elapsed = now - lastPoint.time;
      const velocity = elapsed > 0 ? dist / elapsed : 0;
      
      // Speed mappings: drawing quickly scales down thickness, slow maps to full thick sizes
      const targetPressure = Math.max(0.2, Math.min(1.5, 1.5 - velocity * 0.35));
      // Dampen rapid pressure jumps for smooth aesthetic strokes
      pressure = lastPoint.pressure + (targetPressure - lastPoint.pressure) * 0.25;
    }

    const newPoint: Point = { x: coords.x, y: coords.y, pressure };
    activePointsRef.current.push(newPoint);

    lastPointRef.current = {
      x: coords.x,
      y: coords.y,
      time: now,
      pressure,
    };

    if (settings.selectedTool === 'eraser') {
      eraseStrokesAt(coords.x, coords.y);
    } else {
      // Draw immediately on canvas overlay context bypassing React render to maximize responsiveness
      drawAll();
    }

    e.preventDefault();
  };

  // POINTER UP HANDLER
  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    // Commit active sketch stroke to React state
    if (settings.selectedTool === 'pen' && activePointsRef.current.length > 0) {
      const newStroke: Stroke = {
        id: `stroke-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        points: [...activePointsRef.current],
        color: settings.selectedColor,
        size: settings.penSize,
        opacity: settings.opacity,
        createdAt: Date.now(),
      };
      
      onStrokesChange([...strokes, newStroke]);
    }

    activePointsRef.current = [];
    lastPointRef.current = null;
    drawAll();
    
    e.preventDefault();
  };

  // ERASER EVALUATION SYSTEM
  // Instantly prunes any stroke intersected by the eraser radius bounds
  const eraseStrokesAt = (px: number, py: number) => {
    const eraserRadius = settings.eraserSize / 2;
    
    // Check proximity to any stroke points
    const remainingStrokes = strokes.filter((stroke) => {
      for (const pt of stroke.points) {
        const dx = pt.x - px;
        const dy = pt.y - py;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= eraserRadius) {
          return false; // Intersected, delete stroke!
        }
      }
      return true; // Safe
    });

    if (remainingStrokes.length !== strokes.length) {
      onStrokesChange(remainingStrokes);
    }
  };

  const handlePointerLeave = () => {
    hoverPosRef.current = null;
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      // Commit stroke if any
      if (settings.selectedTool === 'pen' && activePointsRef.current.length > 0) {
        const newStroke: Stroke = {
          id: `stroke-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          points: [...activePointsRef.current],
          color: settings.selectedColor,
          size: settings.penSize,
          opacity: settings.opacity,
          createdAt: Date.now(),
        };
        onStrokesChange([...strokes, newStroke]);
      }
      activePointsRef.current = [];
      lastPointRef.current = null;
    }
    drawAll();
  };

  const getCursorStyle = (): string => {
    if (settings.selectedTool === 'eraser') {
      return 'none'; // Hide default cursor, show canvas custom eraser circle
    }
    if (settings.selectedTool === 'pen') {
      const style = settings.cursorStyle || 'colored-dot';
      const sizeValue = Math.max(4, settings.penSize);
      const colorHex = settings.selectedColor || '#ef4444';
      
      if (style === 'colored-dot') {
        const r = sizeValue / 2;
        const boxSize = Math.max(32, Math.ceil(sizeValue) + 8);
        const center = boxSize / 2;
        // Clean white and dark double borders for high visibility on any document colors
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${boxSize}" height="${boxSize}" viewBox="0 0 ${boxSize} ${boxSize}">
          <circle cx="${center}" cy="${center}" r="${r}" fill="${encodeURIComponent(colorHex)}" stroke="rgba(255,255,255,0.9)" stroke-width="1.5"/>
          <circle cx="${center}" cy="${center}" r="${r}" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="0.5"/>
        </svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${center} ${center}, auto`;
      }
      
      if (style === 'precision-circle') {
        const r = sizeValue / 2;
        const boxSize = Math.max(32, Math.ceil(sizeValue) + 8);
        const center = boxSize / 2;
        // Hollow circle matching pen size exactly
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${boxSize}" height="${boxSize}" viewBox="0 0 ${boxSize} ${boxSize}">
          <circle cx="${center}" cy="${center}" r="${r}" fill="none" stroke="${encodeURIComponent(colorHex)}" stroke-width="2"/>
          <circle cx="${center}" cy="${center}" r="${r}" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="1" stroke-dasharray="2,2"/>
          <circle cx="${center}" cy="${center}" r="1.5" fill="${encodeURIComponent(colorHex)}"/>
        </svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${center} ${center}, crosshair`;
      }

      if (style === 'plus') {
        const r = Math.max(6, sizeValue / 2);
        const boxSize = Math.max(32, r * 2 + 12);
        const center = boxSize / 2;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${boxSize}" height="${boxSize}" viewBox="0 0 ${boxSize} ${boxSize}">
          <!-- Outer white outline for high contrast -->
          <line x1="${center - r - 4}" y1="${center}" x2="${center + r + 4}" y2="${center}" stroke="rgba(255,255,255,0.9)" stroke-width="3" stroke-linecap="round"/>
          <line x1="${center}" y1="${center - r - 4}" x2="${center}" y2="${center + r + 4}" stroke="rgba(255,255,255,0.9)" stroke-width="3" stroke-linecap="round"/>
          <!-- Inner colored lines -->
          <line x1="${center - r - 4}" y1="${center}" x2="${center + r + 4}" y2="${center}" stroke="${encodeURIComponent(colorHex)}" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="${center}" y1="${center - r - 4}" x2="${center}" y2="${center + r + 4}" stroke="${encodeURIComponent(colorHex)}" stroke-width="1.5" stroke-linecap="round"/>
          <!-- Center colored dot -->
          <circle cx="${center}" cy="${center}" r="2" fill="${encodeURIComponent(colorHex)}" stroke="white" stroke-width="0.5"/>
        </svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${center} ${center}, crosshair`;
      }

      if (style === 'square-outline') {
        const r = sizeValue / 2;
        const boxSize = Math.max(32, Math.ceil(sizeValue) + 8);
        const center = boxSize / 2;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${boxSize}" height="${boxSize}" viewBox="0 0 ${boxSize} ${boxSize}">
          <rect x="${center - r}" y="${center - r}" width="${sizeValue}" height="${sizeValue}" fill="none" stroke="${encodeURIComponent(colorHex)}" stroke-width="2"/>
          <rect x="${center - r}" y="${center - r}" width="${sizeValue}" height="${sizeValue}" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="1" stroke-dasharray="2,2"/>
          <circle cx="${center}" cy="${center}" r="1.5" fill="${encodeURIComponent(colorHex)}"/>
        </svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${center} ${center}, crosshair`;
      }

      if (style === 'pencil') {
        const r = Math.max(2, Math.min(10, sizeValue / 2));
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
          <g transform="translate(4, 4)">
            <!-- White background path for contrast -->
            <path d="M24 0l4 4-18 18-6 2 2-6z" fill="white" stroke="white" stroke-width="3"/>
            <!-- Colored drawing tip -->
            <path d="M2 20l4-1.5L4.5 17z" fill="${encodeURIComponent(colorHex)}"/>
            <!-- Pencil wooden cone -->
            <path d="M6 18.5l-4 1.5 1.5-4z" fill="#e2e8f0" stroke="#475569" stroke-width="1"/>
            <!-- Pencil body -->
            <path d="M18 4l6 6-12 12-6-6z" fill="#f59e0b" stroke="#475569" stroke-width="1"/>
            <!-- Pencil metal band -->
            <path d="M21 1l3 3-2 2-3-3z" fill="#cbd5e1" stroke="#475569" stroke-width="1"/>
            <!-- Pencil eraser -->
            <path d="M23.5 1.5l1.5-1.5 2.5 2.5-1.5 1.5z" fill="#f43f5e" stroke="#475569" stroke-width="1"/>
            <!-- Lead preview circle under tip -->
            <circle cx="2" cy="20" r="${r}" fill="${encodeURIComponent(colorHex)}" stroke="rgba(255,255,255,0.9)" stroke-width="1.5"/>
            <circle cx="2" cy="20" r="${r}" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="0.5"/>
          </g>
        </svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 6 24, pointer`;
      }

      if (style === 'brush-tip') {
        const r = Math.max(2, Math.min(10, sizeValue / 2));
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
          <g transform="translate(4, 4)">
            <!-- White backing outline -->
            <path d="M12 22C17.5 22 22 17.5 22 12C22 4 12 1 12 1C12 1 2 4 2 12C2 17.5 6.5 22 12 22Z" fill="white" stroke="white" stroke-width="2.5" />
            <!-- Brush wooden handle -->
            <path d="M22 2l4 4-16 16-4-4z" fill="#b45309" stroke="#475569" stroke-width="1"/>
            <!-- Metallic ferrule -->
            <path d="M8 18l4 4-2 2-4-4z" fill="#94a3b8" stroke="#475569" stroke-width="1"/>
            <!-- Brush bristle tip with selected color -->
            <path d="M4 22c-2 2-3 5-3 5s3-1 5-3l-2-2z" fill="${encodeURIComponent(colorHex)}" stroke="#475569" stroke-width="0.5"/>
            <!-- Active color circle/splat at the very tip (1, 27) -->
            <circle cx="1" cy="27" r="${r}" fill="${encodeURIComponent(colorHex)}" stroke="rgba(255,255,255,0.9)" stroke-width="1.5"/>
            <circle cx="1" cy="27" r="${r}" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="0.5"/>
          </g>
        </svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 5 31, pointer`;
      }
      
      return 'crosshair';
    }
    return 'default';
  };

  return (
    <canvas
      id="webpen-canvas-overlay"
      ref={canvasRef}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: settings.selectedTool === 'cursor' ? 'none' : 'auto',
        touchAction: 'none',
        zIndex: 50,
        cursor: getCursorStyle(),
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
    />
  );
}
