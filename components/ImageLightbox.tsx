import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { lockPageScroll, unlockPageScroll } from './SmoothScroll';
import {
  FIT_VIEW, MIN_SCALE, MAX_SCALE, fitImage, panView, zoomView, resizeView,
  type Point, type Geometry, type View,
} from './imageLightboxGeometry';
import './ImageLightbox.css';

type LightboxImage = { src: string; alt: string };
interface ImageLightboxProps {
  images: LightboxImage[];
  index: number | null;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

const ZOOM_STEP = 0.5;
const CENTRE = { x: 0, y: 0 };
const EMPTY_GEOMETRY: Geometry = {
  viewport: { width: 0, height: 0 },
  fit: { width: 0, height: 0 },
};

const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function Viewer({ images, index, onClose, onNavigate }: ImageLightboxProps & { index: number }) {
  const current = images[index];
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const geometryRef = useRef<Geometry>(EMPTY_GEOMETRY);
  const viewRef = useRef<View>(FIT_VIEW);
  const [geometry, setGeometry] = useState<Geometry>(EMPTY_GEOMETRY);
  const [view, setView] = useState<View>(FIT_VIEW);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [dragging, setDragging] = useState(false);

  const commitView = useCallback((next: View) => {
    viewRef.current = next;
    setView(next);
  }, []);
  const resetView = useCallback(() => commitView(FIT_VIEW), [commitView]);
  const clearPointers = useCallback(() => {
    const stage = stageRef.current;
    for (const id of pointers.current.keys()) {
      if (stage?.hasPointerCapture(id)) stage.releasePointerCapture(id);
    }
    pointers.current.clear();
    setDragging(false);
  }, []);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    const image = imageRef.current;
    if (!stage || !image || !image.naturalWidth) return;
    const viewport = { width: stage.clientWidth, height: stage.clientHeight };
    const fit = fitImage({ width: image.naturalWidth, height: image.naturalHeight }, viewport);
    const previous = geometryRef.current;
    if (previous.fit.width === fit.width && previous.fit.height === fit.height &&
        previous.viewport.width === viewport.width && previous.viewport.height === viewport.height) return;
    const next = { viewport, fit };
    geometryRef.current = next;
    setGeometry(next);
    commitView(resizeView(viewRef.current, previous.fit, next));
  }, [commitView]);

  // Only opening or changing the actual image starts a new fit view.
  useLayoutEffect(() => {
    clearPointers();
    geometryRef.current = EMPTY_GEOMETRY;
    setGeometry(EMPTY_GEOMETRY);
    resetView();
    setStatus('loading');
    const image = imageRef.current;
    if (image?.complete) {
      if (image.naturalWidth) {
        measure();
        setStatus('ready');
      } else {
        setStatus('error');
      }
    }
  }, [index, current.src, clearPointers, measure, resetView]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => {
      const { viewport } = geometryRef.current;
      if (stage.clientWidth !== viewport.width || stage.clientHeight !== viewport.height) {
        clearPointers();
        measure();
      }
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [clearPointers, measure]);

  // Portal outside the page's transformed ancestors; keep that page inert and
  // scroll-locked until the dialog closes, then restore the opener's focus.
  useLayoutEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const page = document.getElementById('root');
    const wasInert = page?.inert;
    lockPageScroll();
    if (page) page.inert = true;
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      if (page) page.inert = wasInert ?? false;
      unlockPageScroll();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const localPoint = useCallback((clientX: number, clientY: number): Point => {
    const rect = stageRef.current!.getBoundingClientRect();
    return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 };
  }, []);

  const zoomBy = useCallback((delta: number) => {
    if (!geometryRef.current.fit.width) return;
    const old = viewRef.current;
    commitView(zoomView(old, old.scale + delta, CENTRE, CENTRE, geometryRef.current));
  }, [commitView]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const dialog = dialogRef.current;
    if (!stage || !dialog) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (!stage.contains(event.target as Node) || !geometryRef.current.fit.width || !event.deltaY) return;
      const anchor = localPoint(event.clientX, event.clientY);
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1);
      const old = viewRef.current;
      commitView(zoomView(old, old.scale * Math.exp(-delta * 0.0025), anchor, anchor, geometryRef.current));
    };
    dialog.addEventListener('wheel', onWheel, { passive: false });
    return () => dialog.removeEventListener('wheel', onWheel);
  }, [commitView, localPoint]);

  const navigate = (direction: number) => {
    if (images.length > 1) onNavigate((index + direction + images.length) % images.length);
  };

  const handleKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Tab') {
      const buttons = [...(dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
      if (!buttons.length) return;
      const active = document.activeElement;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if ((!buttons.includes(active as HTMLButtonElement)) || (event.shiftKey && active === first) || (!event.shiftKey && active === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
      return;
    }
    const { key } = event;
    if (key === 'Escape') onClose();
    else if (key === '+' || key === '=') zoomBy(ZOOM_STEP);
    else if (key === '-' || key === '_') zoomBy(-ZOOM_STEP);
    else if (key === '0') resetView();
    else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
      if (viewRef.current.scale > MIN_SCALE && !event.shiftKey) {
        const step = 80;
        const delta = { x: key === 'ArrowLeft' ? step : key === 'ArrowRight' ? -step : 0,
          y: key === 'ArrowUp' ? step : key === 'ArrowDown' ? -step : 0 };
        commitView(panView(viewRef.current, delta, geometryRef.current));
      } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
        navigate(key === 'ArrowLeft' ? -1 : 1);
      }
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (status !== 'ready' || event.button !== 0 || pointers.current.size >= 2) return;
    const stage = event.currentTarget;
    event.preventDefault();
    stage.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, localPoint(event.clientX, event.clientY));
    setDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const active = pointers.current;
    const previous = active.get(event.pointerId);
    if (!previous) return;
    const next = localPoint(event.clientX, event.clientY);
    const oldView = viewRef.current;
    const other = Array.from(active.entries()).find(([id]) => id !== event.pointerId)?.[1];
    active.set(event.pointerId, next);
    if (other) {
      const ratio = distance(next, other) / Math.max(distance(previous, other), 1);
      commitView(zoomView(oldView, oldView.scale * ratio, midpoint(previous, other), midpoint(next, other), geometryRef.current));
    } else {
      commitView(panView(oldView, { x: next.x - previous.x, y: next.y - previous.y }, geometryRef.current));
    }
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (!pointers.current.size) setDragging(false);
    if (event.type !== 'lostpointercapture' && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const zoomed = view.scale > MIN_SCALE;
  const ready = status === 'ready' && geometry.fit.width > 0;

  // A zoom control can become disabled when it reaches a limit; keep focus
  // inside the dialog so the next keyboard action still works.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const active = document.activeElement;
    if (dialog && (!dialog.contains(active) || (active instanceof HTMLButtonElement && active.disabled))) {
      const reset = dialog.querySelector<HTMLButtonElement>('.image-viewer__reset:not(:disabled)');
      (reset ?? closeRef.current)?.focus({ preventScroll: true });
    }
  }, [ready, view.scale, index]);
  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Image viewer" aria-describedby="image-viewer-instructions"
      className="image-viewer" data-lenis-prevent onKeyDownCapture={handleKey}>
      <header className="image-viewer__header">
        <div className="image-viewer__description">
          <span className="image-viewer__title" title={current.alt}>{current.alt || 'Image viewer'}</span>
          {images.length > 1 && <span className="image-viewer__count" aria-live="polite">{index + 1} / {images.length}</span>}
        </div>
        <button ref={closeRef} className="image-viewer__button" type="button" onClick={onClose} aria-label="Close image viewer" title="Close (Esc)"><X size={22} /></button>
      </header>
      <div ref={stageRef} className="image-viewer__canvas" data-zoomed={zoomed} data-dragging={dragging}
        onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd} onLostPointerCapture={handlePointerEnd}>
        {status !== 'ready' && <div className="image-viewer__status" role="status">{status === 'loading' ? 'Loading image…' : 'This image could not be loaded.'}</div>}
        <div className="image-viewer__origin" style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0)` }}>
          <img ref={imageRef} key={`${index}:${current.src}`} src={current.src} alt={current.alt} draggable={false}
            onLoad={() => { measure(); setStatus('ready'); }} onError={() => setStatus('error')}
            className="image-viewer__image" style={{ width: geometry.fit.width * view.scale, height: geometry.fit.height * view.scale, visibility: ready ? 'visible' : 'hidden' }} />
        </div>
      </div>
      <footer className="image-viewer__footer">
        <span id="image-viewer-instructions" className="image-viewer__hint">Scroll or pinch to zoom · Drag or arrows to pan · Shift + ← / → to switch images</span>
        <div className="image-viewer__controls">
          {images.length > 1 && <button type="button" className="image-viewer__button" onClick={() => navigate(-1)} aria-label="Previous image" title="Previous image (Shift + ← when zoomed)"><ChevronLeft size={22} /></button>}
          <div className="image-viewer__zoom" role="group" aria-label="Zoom controls">
            <button type="button" className="image-viewer__button" disabled={!ready || !zoomed} onClick={() => zoomBy(-ZOOM_STEP)} aria-label="Zoom out" title="Zoom out (-)"><ZoomOut size={19} /></button>
            <button type="button" className="image-viewer__reset" disabled={!ready} onClick={resetView} aria-label={`Reset zoom to fit; current zoom ${Math.round(view.scale * 100)} percent`} title="Fit image (0)">{Math.round(view.scale * 100)}%</button>
            <button type="button" className="image-viewer__button" disabled={!ready || view.scale >= MAX_SCALE} onClick={() => zoomBy(ZOOM_STEP)} aria-label="Zoom in" title="Zoom in (+)"><ZoomIn size={19} /></button>
          </div>
          {images.length > 1 && <button type="button" className="image-viewer__button" onClick={() => navigate(1)} aria-label="Next image" title="Next image (Shift + → when zoomed)"><ChevronRight size={22} /></button>}
        </div>
      </footer>
    </div>, document.body,
  );
}

export const ImageLightbox: React.FC<ImageLightboxProps> = (props) => {
  if (props.index === null || !props.images[props.index]) return null;
  return <Viewer {...props} index={props.index} />;
};
