import { useEffect, useRef } from 'react';
import { Ban } from 'lucide-react';
import { initialShapeXs } from './heroMotionGeometry';
import { usePhoneTilt } from './usePhoneTilt';
import { useReducedMotion } from 'framer-motion';
import type { Body as PhysicsBody, Vector } from 'matter-js';
import {heroFillGeometry,heroDropX,heroStaticPosition,MAX_EXTRA_SHAPES,SHAPES_PER_PRESS} from './heroFillGeometry';

type HeroPhysicsProps = {
  active: boolean;
  interactive?: boolean;
  openingPreview?: boolean;
};

const sizeFor = (preview = false) => {
  const width = window.innerWidth;
  return width < 700 ? (preview ? Math.min(64, width * .18) : Math.min(96, width * 0.25)) : Math.max(76, Math.min(112, width * 0.075));
};

const FULL_HOLD_MS = 2000;

export function HeroPhysics({ active, interactive = false, openingPreview = false }: HeroPhysicsProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const asteriskRef = useRef<SVGSVGElement>(null);
  const squareRef = useRef<SVGSVGElement>(null);
  const circleRef = useRef<SVGSVGElement>(null);
  const extraRefs = useRef<(SVGSVGElement | null)[]>([]);
  const releaseRef = useRef<(() => void) | null>(null);
  const pendingRef = useRef(0);
  const reduceMotion = useReducedMotion();
  const tilt = usePhoneTilt(openingPreview, active, reduceMotion, stageRef);
  const release = () => {
    tilt.requestIfNeeded();
    if (releaseRef.current) releaseRef.current();
    else pendingRef.current = Math.min(MAX_EXTRA_SHAPES, pendingRef.current + 1);
  };

  useEffect(() => {
    if (!active) return;
    // The stage stays anchored to the bottom at its expanded height. Collapsing
    // the card no longer rescales bodies or moves the physics floor every frame.
    const container = stageRef.current;
    const pointerContainer = container?.parentElement;
    const asteriskNode = asteriskRef.current;
    const squareNode = squareRef.current;
    const circleNode = circleRef.current;
    if (!container || !pointerContainer || !asteriskNode || !squareNode || !circleNode) return;

    const nodes = [asteriskNode, squareNode, circleNode];
    const extras = interactive ? extraRefs.current.filter((node): node is SVGSVGElement => node !== null) : [];
    let extraCount = 0;
    let resetTimer: number | undefined;
    let width = container.clientWidth;
    let height = container.clientHeight;
    let size = sizeFor(openingPreview);
    let fill = heroFillGeometry(width,height,size);
    let disposed = false;
    const initialXs = () => {
      if (!openingPreview) return [width*.22,width*.48,width*.74];
      const role=pointerContainer.querySelector('.dashboard-hero__typed--role');
      const left=role ? role.getBoundingClientRect().left-container.getBoundingClientRect().left : undefined;
      return initialShapeXs(width,size,left,window.innerWidth<700);
    };
    const readout = () => { container.dataset.fillCount=String(extraCount); container.dataset.fillCapacity=String(fill.capacity); };
    const hideExtra = (node:SVGSVGElement) => { node.style.opacity='0'; delete node.dataset.active; };
    const cancelReset = () => { if(resetTimer!==undefined) window.clearTimeout(resetTimer); resetTimer=undefined; };
    const scheduleReset = (fn:()=>void,ms=FULL_HOLD_MS) => {
      if(resetTimer!==undefined)return;
      resetTimer=window.setTimeout(()=>{resetTimer=undefined;if(!disposed)fn();},ms);
    };
    const installRelease = (onRelease: () => void) => {
      releaseRef.current = onRelease;
      const pending = pendingRef.current;
      pendingRef.current = 0;
      for (let i = 0; i < pending; i++) onRelease();
    };
    const takeExtra = () => extraCount++;
    readout();

    const setNodeSizes = () => [...nodes, ...extras].forEach((node, index) => {
      const dimension = index < 3 ? size : fill.dimension;
      node.style.width = `${dimension}px`;
      node.style.height = `${dimension}px`;
    });
    setNodeSizes();
    const draw = (node: SVGSVGElement, x: number, y: number, angle: number, dimension = size) => {
      node.style.transform = `translate3d(${x - dimension / 2}px, ${y - dimension / 2}px, 0) rotate(${angle}rad)`;
      node.style.opacity = '1';
      if(node.classList.contains('dashboard-hero__shape--extra')) node.dataset.active='true';
    };

    // People who request less motion see the shapes at rest, without a physics loop.
    if (reduceMotion) {
      const resetStatic=()=>{ extraCount=0;extras.forEach(hideExtra);readout();rest(); };
      const rest = () => {
        width = container.clientWidth;
        height = container.clientHeight;
        size = sizeFor(openingPreview);
        fill=heroFillGeometry(width,height,size);
        setNodeSizes();
        const xs=initialXs();
        draw(asteriskNode, xs[0], height - size * 0.48, -0.12);
        draw(squareNode, xs[1], height - size * 0.38, 0.14);
        draw(circleNode, xs[2], height - size * 0.38, 0);
        extras.slice(0, extraCount).forEach((node, i) => {
          const p=heroStaticPosition(i,width,height,fill.dimension,Math.max(extraCount,fill.capacity));
          draw(node,p.x,p.y,p.angle,fill.dimension);
        });
        if(extraCount>=fill.capacity) scheduleReset(resetStatic,1300);
        readout();
      };
      const observer = new ResizeObserver(rest);
      observer.observe(container);
      rest();
      if (extras.length) installRelease(() => {
        if(resetTimer!==undefined)return;
        for(let i=0;i<SHAPES_PER_PRESS&&extraCount<fill.capacity;i++) takeExtra();
        rest();
      });
      return () => {
        disposed=true;
        cancelReset();
        observer.disconnect();
        releaseRef.current = null;
        extras.forEach(hideExtra);
      };
    }

    let cleanup = () => { disposed = true; };
    // Matter is loaded only when the intro is ready, keeping it out of the initial bundle.
    import('matter-js').then(({ default: Matter }) => {
      if (disposed) return;
      const { Engine, Bodies, Body, Composite, Sleeping } = Matter;
      const engine = Engine.create({ enableSleeping: true });
      engine.gravity.y = 0.92;
      engine.positionIterations = 8;
      engine.velocityIterations = 6;

      const makeAsterisk = (x: number, y: number, dimension = size) => Body.create({
        parts: [0, 60, 120].map((degrees) => Bodies.rectangle(x, y, dimension, dimension * 0.24, {
          chamfer: { radius: dimension * 0.015 },
          angle: degrees * Math.PI / 180,
        })),
        restitution: 0.16,
        friction: 0.58,
        frictionAir: 0.025,
      });

      const xs=initialXs();
      const shapes: PhysicsBody[] = [
        makeAsterisk(xs[0], -size * 0.35),
        Bodies.rectangle(xs[1], -size * 0.85, size * 0.74, size * 0.74, {
          chamfer: { radius: size * 0.015 },
          restitution: 0.12,
          friction: 0.64,
          frictionAir: 0.028,
        }),
        Bodies.circle(xs[2], -size * 1.35, size * 0.38, {
          restitution: 0.14,
          friction: 0.56,
          frictionAir: 0.03,
        }),
      ];
      const makeExtra = (index: number, x: number, y: number) => {
        const dimension = fill.dimension;
        const type = index % 3;
        const options = { restitution: 0.15, friction: 0.6, frictionAir: 0.028 };
        if (type === 0) return makeAsterisk(x, y, dimension);
        if (type === 1) return Bodies.rectangle(x, y, dimension * 0.74, dimension * 0.74, {
          ...options, chamfer: { radius: dimension * 0.015 },
        });
        return Bodies.circle(x, y, dimension * 0.38, options);
      };
      Body.setAngle(shapes[0], -0.18);
      Body.setAngle(shapes[1], 0.15);
      Body.setAngularVelocity(shapes[0], 0.012);
      Body.setAngularVelocity(shapes[1], -0.009);

      const wallThickness = 120;
      let walls: PhysicsBody[] = [];
      const rebuildWalls = () => {
        Composite.remove(engine.world, walls);
        const t = wallThickness;
        const inset = size * 0.22;
        walls = [
          Bodies.rectangle(width / 2, height + t / 2, width + t * 2, t, { isStatic: true }),
          Bodies.rectangle(inset - t / 2, -height / 2, t, height * 4, { isStatic: true }),
          Bodies.rectangle(width - inset + t / 2, -height / 2, t, height * 4, { isStatic: true }),
          Bodies.rectangle(width / 2, -height * 1.5 - t / 2, width + t * 2, t, { isStatic: true }),
        ];
        Composite.add(engine.world, walls);
      };

      const parked = { x: -10000, y: -10000 };
      let pusherRadius = Math.max(12, size * 0.24);
      const pusher = Bodies.circle(parked.x, parked.y, pusherRadius, { isStatic: true });
      let target = parked;
      let pointerInside = false;
      Composite.add(engine.world, [...shapes, pusher]);
      rebuildWalls();

      // The stage capacity follows the actual visible area. Each press drops
      // a small batch spread across the full width. Once the pile has filled,
      // let it settle briefly and reset the stage to its three original shapes.
      const resetPile=()=>{
        Composite.remove(engine.world,shapes.splice(3));
        extras.forEach(hideExtra);
        extraCount=0;readout();
        const positions=initialXs();
        shapes.forEach((body,index)=>{
          Body.setPosition(body,{x:positions[index],y:-size*(.35+index*.5)});
          Body.setVelocity(body,{x:0,y:0});
          Body.setAngle(body,index===0?-.18:index===1?.15:0);
          Body.setAngularVelocity(body,index===0?.012:index===1?-.009:0);
          Sleeping.set(body,false);
        });
      };
      if (extras.length) installRelease(() => {
        if(resetTimer!==undefined)return;
        for(let j=0;j<SHAPES_PER_PRESS&&extraCount<fill.capacity;j++) {
          const index=takeExtra();
          const x=heroDropX(index,width,fill.dimension),y=-fill.dimension*(.45+j*.9);
          const body=makeExtra(index,x,y);
          Body.setAngle(body,index%2?.22:-.18);
          Body.setAngularVelocity(body,index%2?.014:-.014);
          Body.setVelocity(body,{x:index%2?-.65:.65,y:1.4});
          shapes.push(body);
          Composite.add(engine.world,body);
          draw(extras[index],x,y,body.angle,fill.dimension);
        }
        readout();
        if(extraCount>=fill.capacity)scheduleReset(resetPile);
      });

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        const rect = container.getBoundingClientRect();
        target = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        if (!pointerInside) {
          Body.setPosition(pusher, target);
          pointerInside = true;
        }
      };
      const onPointerLeave = () => {
        pointerInside = false;
        target = parked;
        Body.setPosition(pusher, parked);
      };
      pointerContainer.addEventListener('pointermove', onPointerMove, { passive: true });
      pointerContainer.addEventListener('pointerleave', onPointerLeave);

      const onResize = () => {
        const nextWidth = container.clientWidth;
        const nextHeight = container.clientHeight;
        if (Math.abs(nextWidth - width) < 1 && Math.abs(nextHeight - height) < 1) return;
        const widthRatio = nextWidth / width;
        const heightDelta = nextHeight - height;
        width = nextWidth;
        height = nextHeight;
        const nextSize = sizeFor(openingPreview);
        const nextFill=heroFillGeometry(width,height,nextSize);
        if(Math.abs(nextSize-size)>1 || Math.abs(nextFill.dimension-fill.dimension)>1) {
          shapes.forEach((shape,index)=>{const ratio=index<3?nextSize/size:nextFill.dimension/fill.dimension;Body.scale(shape,ratio,ratio);});
          const nextPusherRadius=Math.max(12,nextSize*.24);
          Body.scale(pusher,nextPusherRadius/pusherRadius,nextPusherRadius/pusherRadius);
          pusherRadius=nextPusherRadius;
        }
        size=nextSize;fill=nextFill;setNodeSizes();readout();
        shapes.forEach((shape,index)=>{
          const horizontalMargin=interactive?(index<3?size:fill.dimension)*.59:size*.72;
          const preferred=openingPreview && extraCount===0 && !tilt.gravity.current && index<3 ? initialXs()[index] : shape.position.x*widthRatio;
          const x=Math.max(horizontalMargin,Math.min(width-horizontalMargin,preferred));
          const bottomExtent=shape.bounds.max.y-shape.position.y;
          const y=Math.min(height-bottomExtent,shape.position.y+heightDelta);
          if(x!==shape.position.x || y!==shape.position.y)Body.setPosition(shape,{x,y});
        });
        if(extraCount>=fill.capacity)scheduleReset(resetPile,1300);
        rebuildWalls();
        onPointerLeave();
      };
      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(container);

      const drawShapes = () => shapes.forEach((shape, index) =>
        draw(index < 3 ? nodes[index] : extras[index - 3], shape.position.x, shape.position.y, shape.angle, index < 3 ? size : fill.dimension));
      drawShapes();

      const step = 1000 / 60;
      let accumulator = 0;
      let previous = performance.now();
      let frame = 0;
      let running = false;
      let inView = false;
      const tick = (now: number) => {
        accumulator += Math.min(now - previous, 100);
        previous = now;
        while (accumulator >= step) {
          if (pointerInside) {
            const deltaX = (target.x - pusher.position.x) * 0.24;
            const deltaY = (target.y - pusher.position.y) * 0.24;
            const distance = Math.hypot(deltaX, deltaY);
            const scale = distance > 16 ? 16 / distance : 1;
            (Body.setPosition as (body: PhysicsBody, position: Vector, updateVelocity: boolean) => void)(pusher, {
              x: pusher.position.x + deltaX * scale,
              y: pusher.position.y + deltaY * scale,
            }, true);
            if (distance > 0.5) shapes.forEach((shape) => Sleeping.set(shape, false));
          }
          if(openingPreview){
            const targetGravity=tilt.gravity.current??{x:0,y:.92};
            const dx=(targetGravity.x-engine.gravity.x)*.14,dy=(targetGravity.y-engine.gravity.y)*.14;
            if(Math.abs(dx)+Math.abs(dy)>.004)shapes.forEach(shape=>Sleeping.set(shape,false));
            engine.gravity.x+=dx;engine.gravity.y+=dy;
          }
          Engine.update(engine, step);
          accumulator -= step;
        }
        drawShapes();
        frame = requestAnimationFrame(tick);
      };
      const start = () => {
        if (running) return;
        running = true;
        previous = performance.now();
        accumulator = 0;
        frame = requestAnimationFrame(tick);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(frame);
      };
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) start();
        else stop();
      }, { threshold: 0.05 });
      const onVisibility = () => document.hidden || !inView ? stop() : start();
      visibilityObserver.observe(pointerContainer);
      document.addEventListener('visibilitychange', onVisibility);

      cleanup = () => {
        disposed = true;
        releaseRef.current = null;
        cancelReset();
        extras.forEach(hideExtra);
        stop();
        resizeObserver.disconnect();
        visibilityObserver.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        pointerContainer.removeEventListener('pointermove', onPointerMove);
        pointerContainer.removeEventListener('pointerleave', onPointerLeave);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    });
    return () => { releaseRef.current = null; cleanup(); };
  }, [active, reduceMotion, interactive, openingPreview, tilt.gravity]);

  return (
    <>
    <div ref={stageRef} className="dashboard-hero__physics" aria-hidden="true">
      <svg ref={asteriskRef} className="dashboard-hero__shape dashboard-hero__shape--asterisk" viewBox="-50 -50 100 100">
        {[0, 60, 120].map((degrees) => (
          <rect key={degrees} x="-50" y="-12" width="100" height="24" rx="1.5" transform={`rotate(${degrees})`} />
        ))}
      </svg>
      <svg ref={squareRef} className="dashboard-hero__shape dashboard-hero__shape--square" viewBox="-50 -50 100 100">
        <rect x="-37" y="-37" width="74" height="74" rx="1.5" />
      </svg>
      <svg ref={circleRef} className="dashboard-hero__shape dashboard-hero__shape--circle" viewBox="-50 -50 100 100">
        <circle cx="0" cy="0" r="38" />
      </svg>
      {interactive && Array.from({ length: MAX_EXTRA_SHAPES }, (_, index) => (
        <svg key={index} ref={node => { extraRefs.current[index] = node; }}
          className={`dashboard-hero__shape dashboard-hero__shape--${['asterisk', 'square', 'circle'][index % 3]} dashboard-hero__shape--extra`}
          viewBox="-50 -50 100 100">
          {index % 3 === 0 ? [0, 60, 120].map(degrees => (
            <rect key={degrees} x="-50" y="-12" width="100" height="24" rx="1.5" transform={`rotate(${degrees})`} />
          )) : index % 3 === 1 ? <rect x="-37" y="-37" width="74" height="74" rx="1.5" /> : <circle cx="0" cy="0" r="38" />}
        </svg>
      ))}
    </div>
    {interactive && <button type="button" className="dashboard-hero__release" onClick={release} disabled={!active} title="Release another shape"><Ban size={14} strokeWidth={1.8} aria-hidden="true" />Do not press</button>}
    </>
  );
}
