import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  renderProceduralPainting,
  TOTAL_ANIMATION_DURATION_MS,
  VIEWBOX_HEIGHT,
  VIEWBOX_WIDTH,
} from './proceduralPainting';
import './self-painting-reveal.css';

export interface SelfPaintingRevealProps {
  imageSrc?: string;
  altText?: string;
  onAnimationComplete?: () => void;
  className?: string;
  message?: string;
}

/** Hook to listen to prefers-reduced-motion system preference */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);

    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/** Formats dedication message separating Latin & Devanagari script for optimal typography */
function renderDedicationMessage(text: string) {
  const segments = text.split(/([\u0900-\u097F]+(?:[\s\u0900-\u097F।॥]*[\u0900-\u097F])?)/);
  if (segments.length <= 1) {
    return text;
  }

  return segments.map((seg, idx) => {
    if (!seg) return null;
    const isDevanagari = /[\u0900-\u097F]/.test(seg);
    return isDevanagari ? (
      <span key={idx} className="dedication-hindi">
        {seg}
      </span>
    ) : (
      <span key={idx} className="dedication-latin">
        {seg}
      </span>
    );
  });
}

export function SelfPaintingReveal({
  altText = 'A lush procedural floral painting with coral rose, midnight blue, flame orange, golden marigold, white anemone, peacock teal, vibrant magenta, and soft peach blossoms in a decorative ceramic vase',
  onAnimationComplete,
  className = '',
  message = 'take care of your self pragya and जल्दी ठीक हो जा!!!',
}: SelfPaintingRevealProps) {
  const reducedMotion = useReducedMotion();

  const [replayCount, setReplayCount] = useState(0);
  const [isComplete, setIsComplete] = useState(reducedMotion);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const currentElapsedRef = useRef<number>(0);

  // Resize and redraw logic
  const redraw = (elapsed: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderProceduralPainting(ctx, elapsed, canvas.width, canvas.height);
  };

  // Canvas pixel density setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      const targetWidth = Math.round((rect.width || VIEWBOX_WIDTH) * dpr);
      const targetHeight = Math.round((rect.height || VIEWBOX_HEIGHT) * dpr);

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        redraw(currentElapsedRef.current);
      }
    };

    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(canvas);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Animation lifecycle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const totalSeconds = TOTAL_ANIMATION_DURATION_MS / 1000;

    if (reducedMotion) {
      currentElapsedRef.current = totalSeconds;
      redraw(totalSeconds);
      setIsComplete(true);
      return;
    }

    setIsComplete(false);
    startTimeRef.current = null;
    currentElapsedRef.current = 0;

    const tick = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }

      const elapsed = (timestamp - startTimeRef.current) / 1000;
      currentElapsedRef.current = Math.min(elapsed, totalSeconds);

      redraw(currentElapsedRef.current);

      if (elapsed < totalSeconds) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        setIsComplete(true);
        if (onAnimationComplete) {
          onAnimationComplete();
        }
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [replayCount, reducedMotion, onAnimationComplete]);

  // Replay handler
  const handleReplay = () => {
    if (reducedMotion) {
      setIsComplete(true);
      return;
    }
    setIsComplete(false);
    setReplayCount((prev) => prev + 1);
  };

  return (
    <div className={`self-painting-container ${className}`.trim()}>
      <div
        className={`painting-frame ${isComplete ? 'is-complete' : ''} ${reducedMotion ? 'is-reduced-motion' : ''}`}
        aria-busy={!isComplete && !reducedMotion}
        onClick={isComplete ? handleReplay : undefined}
        role={isComplete ? 'button' : undefined}
        tabIndex={isComplete ? 0 : undefined}
        onKeyDown={
          isComplete
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleReplay();
                }
              }
            : undefined
        }
        aria-label={isComplete ? 'Replay painting reveal animation' : undefined}
      >
        {/* Tactile linen canvas weave grain overlay */}
        <div className="paper-grain-overlay" aria-hidden="true" />

        {/* High performance 60fps procedural painterly canvas */}
        <canvas
          ref={canvasRef}
          className="painting-canvas"
          role="img"
          aria-label={altText}
        />

        {/* Delicate canvas highlight glaze */}
        {!reducedMotion && <div className="canvas-wash" key={replayCount} aria-hidden="true" />}
      </div>

      {/* Screen-reader announcement of painting progress (invisible visually) */}
      <div className="sr-only" aria-live="polite">
        {isComplete ? 'Floral painting reveal complete.' : 'Floral painting is being drawn on canvas.'}
      </div>

      {/* Heartfelt dedication note & replay action control */}
      <footer className="artwork-footer">
        <p className={`dedication-text ${isComplete ? 'is-complete' : ''}`}>
          {renderDedicationMessage(message)}
        </p>

        <div className="artwork-actions">
          <button
            type="button"
            onClick={handleReplay}
            className={`replay-button ${isComplete ? 'is-visible' : 'is-hidden'}`}
            aria-label="Replay painting reveal animation"
            tabIndex={isComplete ? 0 : -1}
          >
            <RotateCcw className="replay-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
}

export default SelfPaintingReveal;
