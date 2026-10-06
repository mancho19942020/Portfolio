import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from 'framer-motion';

type TickerItem = { label: string; src?: string; darkContrast?: boolean };

export function DraggableTicker({ items, duration = 48, reverse = false, tools = false }: {
  items: TickerItem[];
  duration?: number;
  reverse?: boolean;
  tools?: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const periodRef = useRef(0);
  const dragRef = useRef<{ id: number; x: number } | null>(null);
  const focusedRef = useRef(false);
  const resumeRef = useRef(() => {});
  const pauseRef = useRef(() => {});
  const [copies, setCopies] = useState(3);
  const reduceMotion = useReducedMotion();

  const move = (distance: number) => {
    const period = periodRef.current;
    if (!period || !trackRef.current) return;
    offsetRef.current = ((offsetRef.current + distance) % period + period) % period;
    trackRef.current.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    if (!viewport || !group) return;
    let frame = 0;
    let previous = 0;
    let visible = false;
    let running = false;

    const tick = (now: number) => {
      const elapsed = previous ? Math.min(now - previous, 48) : 0;
      previous = now;
      move((reverse ? -1 : 1) * periodRef.current * elapsed / (duration * 1000));
      frame = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(frame);
      running = false;
      previous = 0;
    };
    const resume = () => {
      if (running || reduceMotion || !visible || document.hidden || dragRef.current || focusedRef.current) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    pauseRef.current = pause;
    resumeRef.current = resume;

    const measure = () => {
      periodRef.current = group.getBoundingClientRect().width;
      if (!periodRef.current) return;
      setCopies(Math.max(3, Math.ceil(viewport.clientWidth / periodRef.current) + 2));
      move(0);
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(viewport);
    resizeObserver.observe(group);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume();
      else pause();
    });
    visibilityObserver.observe(viewport);
    const onVisibility = () => document.hidden ? pause() : resume();
    document.addEventListener('visibilitychange', onVisibility);
    measure();

    return () => {
      pause();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      resumeRef.current = () => {};
      pauseRef.current = () => {};
    };
  }, [duration, reverse, reduceMotion]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragRef.current = { id: event.pointerId, x: event.clientX };
    pauseRef.current();
    event.currentTarget.setPointerCapture(event.pointerId);
    // Mouse dragging should not move keyboard focus and leave autoplay paused.
    if (event.pointerType === 'mouse') event.preventDefault();
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    move(drag.x - event.clientX);
    drag.x = event.clientX;
  };
  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.id !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    resumeRef.current();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'Home' ? -offsetRef.current : event.key === 'ArrowRight' ? 100 : -100);
  };

  return (
    <div
      ref={viewportRef}
      className="dashboard-ticker"
      role="group"
      tabIndex={0}
      aria-label={`${items.map((item) => item.label).join(', ')}. Drag or use left and right arrow keys to explore.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onKeyDown={onKeyDown}
      onFocus={() => { focusedRef.current = true; pauseRef.current(); }}
      onBlur={() => { focusedRef.current = false; resumeRef.current(); }}
    >
      <div ref={trackRef} className="dashboard-ticker__track" aria-hidden="true">
        {Array.from({ length: copies }, (_, copy) => (
          <div ref={copy === 0 ? groupRef : undefined} className="dashboard-ticker__group" key={copy}>
            {items.map((item, index) => (
              <span className={'dashboard-pill' + (tools ? ' dashboard-pill--tool' : '')} key={item.label + index}>
                {item.src && <img src={item.src} alt="" draggable={false} data-dark-contrast={item.darkContrast || undefined} loading="lazy" />}
                {item.label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
