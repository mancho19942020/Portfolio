/** Responsive, bounded choreography for the dashboard entrance. */
export type OpeningRect = { left: number; top: number; width: number; height: number };
export type OpeningPlan = { x: number; y: number; scaleX: number; scaleY: number; tilt: number; delay: number; duration: number; radius: number; deckWidth:number; deckHeight:number };
export const OPENING_HOLD_MS = 1000;
export const OPENING_FADE_MS = 120;

export function openingVisible(rect: OpeningRect, viewport: OpeningRect) {
  const w = Math.min(rect.left + rect.width, viewport.left + viewport.width) - Math.max(rect.left, viewport.left);
  const h = Math.min(rect.top + rect.height, viewport.top + viewport.height) - Math.max(rect.top, viewport.top);
  return w >= 18 && h >= 24 && w*h >= rect.width*rect.height*.07;
}

export function planDashboardOpening(rect: OpeningRect, viewport: OpeningRect, index: number): OpeningPlan {
  const deckWidth = Math.min(190, Math.max(136, viewport.width * (viewport.width < 700 ? .40 : .16)));
  const deckHeight = deckWidth * 1.42;
  const offset = Math.min(index, 10);
  const cx = viewport.left + viewport.width * .5 + offset * 2.0 - 9;
  const cy = viewport.top + viewport.height * .43 + offset * 1.9 - 10;
  return {
    x: cx - (rect.left + rect.width / 2), y: cy - (rect.top + rect.height / 2),
    scaleX: deckWidth / Math.max(1, rect.width), scaleY: deckHeight / Math.max(1, rect.height),
    tilt: -8 + offset * .96, delay: OPENING_HOLD_MS + index * 54, duration: 650, radius: 13, deckWidth, deckHeight,
  };
}

const CARD_SELECTOR = '.dashboard-hero, .dashboard-experience__card, .dashboard-skills, .dashboard-project';

/** Copy only visual content after the loader hold, when layout and image states
 * have stabilized. Replicas are inert; independently mark decoded images ready
 * because React's onLoad callbacks are not copied by cloneNode. */
function makeOpeningFace(node:HTMLElement,face:HTMLElement) {
  const replica=node.cloneNode(true) as HTMLElement;replica.classList.add('dashboard-opening-face');replica.inert=true;
  replica.querySelector('.dashboard-hero__physics')?.remove();replica.removeAttribute('id');replica.removeAttribute('href');
  replica.querySelectorAll('[id],[aria-controls],[aria-labelledby],[for]').forEach(e=>['id','aria-controls','aria-labelledby','for'].forEach(a=>e.removeAttribute(a)));
  replica.querySelectorAll('img').forEach(img=>{
    img.loading='eager';
    const showDecoded=()=>{if(!img.complete||!img.naturalWidth)return;img.classList.remove('opacity-0');img.classList.add('opacity-100');img.style.transition='none';const wrap=img.closest<HTMLElement>('[data-image-state]');if(wrap){wrap.dataset.imageState='loaded';wrap.setAttribute('aria-busy','false');wrap.querySelector('.image-skeleton')?.remove();}};
    img.addEventListener('load',showDecoded,{once:true});showDecoded();
  });
  face.appendChild(replica);
}

/** Draw the opening deck at its actual physical dimensions. No anisotropic
 * scaling of paper edges, corners, shadow or type during the loader hold. */
function makeBrandCard(plan:OpeningPlan,rect:OpeningRect,rootRect:OpeningRect,index:number,total:number) {
  const card=document.createElement('div');card.className='dashboard-deck-card';card.dataset.deckIndex=String(index);
  if(index===total-1)card.dataset.deckBottom='true';
  const cx=rect.left+rect.width/2+plan.x,cy=rect.top+rect.height/2+plan.y;
  Object.assign(card.style,{left:`${cx-plan.deckWidth/2-rootRect.left}px`,top:`${cy-plan.deckHeight/2-rootRect.top}px`,width:`${plan.deckWidth}px`,height:`${plan.deckHeight}px`,zIndex:String((total-index)*2+1),borderRadius:`${plan.radius}px`});
  card.style.setProperty('--deck-size',`${plan.deckWidth}px`);
  const corner=(letter:string,side:string)=>{const e=document.createElement('span');e.className=`dashboard-deck-corner dashboard-deck-corner--${side}`;e.textContent=letter;return e;};
  const mark=document.createElement('div');mark.className='dashboard-deck-mark';
  const initials=document.createElement('span');initials.className='dashboard-deck-monogram';initials.textContent='GA';
  const pips=document.createElement('span');pips.className='dashboard-deck-pips';
  for(const type of ['asterisk','square','circle']){const pip=document.createElement('i');pip.className=`dashboard-deck-pip dashboard-deck-pip--${type}`;pips.appendChild(pip);}
  mark.append(initials,pips);card.append(corner('G','top'),mark,corner('A','bottom'));
  return card;
}

/** Visible card deck, one-second shimmer, then exact position transforms.
 * Real panels remain in layout and are made fully opaque BEFORE the matching
 * overlay face fades away. Only the top layer fades; no post-landing blink. */
export function playDashboardOpening(root: HTMLElement, onComplete: () => void): () => void {
  const rootRect = root.getBoundingClientRect();
  const viewport: OpeningRect = {left: Math.max(0, rootRect.left), top: Math.max(0, rootRect.top), width: Math.min(rootRect.width, window.innerWidth), height: Math.min(rootRect.height, window.innerHeight - Math.max(0, rootRect.top))};
  if (document.hidden || window.scrollY > 12 || viewport.height < 100 || !HTMLElement.prototype.animate) { onComplete(); return () => {}; }
  const cards = Array.from(root.querySelectorAll<HTMLElement>(CARD_SELECTOR)).map(node => ({node, rect:node.getBoundingClientRect()}))
    .filter(({rect})=>openingVisible(rect,viewport))
    .sort((a,b)=>Math.abs(a.rect.top-b.rect.top)<12?a.rect.left-b.rect.left:a.rect.top-b.rect.top);
  if (!cards.length) { onComplete(); return () => {}; }
  const stage=document.createElement('div');stage.className='dashboard-opening-stage';stage.setAttribute('aria-hidden','true');stage.inert=true;
  root.setAttribute('data-dashboard-opening','loading');root.appendChild(stage);
  const animations:Animation[]=[];
  let closed=false, fallback:number|undefined,holdTimer:number|undefined,landed=0;
  const cleanup=()=>{
    if(closed)return;closed=true;
    if(fallback!==undefined)window.clearTimeout(fallback);
    if(holdTimer!==undefined)window.clearTimeout(holdTimer);
    root.removeAttribute('data-dashboard-opening');
    cards.forEach(({node})=>node.removeAttribute('data-opening-landed'));
    animations.forEach(a=>a.cancel());stage.remove();
    window.removeEventListener('pointerdown',finish,true);window.removeEventListener('wheel',finish,true);window.removeEventListener('touchstart',finish,true);window.removeEventListener('keydown',finish,true);window.removeEventListener('resize',finish);document.removeEventListener('visibilitychange',visibility);
  };
  const finish=()=>{if(closed)return;cleanup();onComplete();};
  const visibility=()=>{if(document.hidden)finish();};
  let end=0;
  const faces:{node:HTMLElement,face:HTMLElement}[]=[];
  cards.forEach(({node,rect},index)=>{
    const plan=planDashboardOpening(rect,viewport,index);
    const shell=document.createElement('div');shell.className='dashboard-opening-card';shell.dataset.openingIndex=String(index);
    const radius=getComputedStyle(node).borderRadius;
    Object.assign(shell.style,{left:`${rect.left-rootRect.left}px`,top:`${rect.top-rootRect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`,zIndex:String((cards.length-index)*2),borderRadius:radius});
    const face=document.createElement('div');face.className='dashboard-opening-face-wrap';face.style.opacity='0';
    shell.appendChild(face);stage.appendChild(shell);faces.push({node,face});
    const stock=makeBrandCard(plan,rect,rootRect,index,cards.length);stage.appendChild(stock);
    // The dashboard surface appears *under* the departing paper card, never
    // as a second translucent layer exposing the page behind it.
    shell.style.opacity='0';
    const shellShow=shell.animate([{opacity:0},{opacity:1}],{delay:plan.delay,duration:1,fill:'both'});animations.push(shellShow);
    const content=face.animate([{opacity:0},{opacity:1}],{delay:plan.delay+plan.duration*.30,duration:plan.duration*.50,easing:'cubic-bezier(.3,.15,.3,1)',fill:'both'});animations.push(content);
    const from=`translate3d(${plan.x}px,${plan.y}px,0) rotate(${plan.tilt}deg) scale(${plan.scaleX},${plan.scaleY})`;
    const fromRadius=`${plan.radius / plan.scaleX}px / ${plan.radius / plan.scaleY}px`;
    const midX=plan.x*.42,midY=plan.y*.42;
    const midScaleX=plan.scaleX+(1-plan.scaleX)*.58,midScaleY=plan.scaleY+(1-plan.scaleY)*.58;
    const anim=shell.animate([
      {transform:from,borderRadius:fromRadius,offset:0},
      {transform:`translate3d(${midX}px,${midY-9}px,0) rotate(${plan.tilt*.33}deg) scale(${midScaleX},${midScaleY})`,borderRadius:radius,offset:.42},
      {transform:'translate3d(0,0,0) rotate(0deg) scale(1,1)',borderRadius:radius,offset:1},
    ],{duration:plan.duration,delay:plan.delay,easing:'cubic-bezier(.25,.78,.25,1)',fill:'both'});
    animations.push(anim);end=Math.max(end,plan.duration+plan.delay);
    // Both layers have identical centers and trajectories. The real-size stock
    // starts crisp and fades early during the morph, before its type stretches.
    const paper=stock.animate([
      {transform:`translate3d(0,0,0) rotate(${plan.tilt}deg) scale(1,1)`,opacity:1,offset:0},
      {transform:`translate3d(${midX-plan.x}px,${midY-9-plan.y}px,0) rotate(${plan.tilt*.33}deg) scale(${midScaleX/plan.scaleX},${midScaleY/plan.scaleY})`,opacity:0,offset:.42},
      {transform:`translate3d(${-plan.x}px,${-plan.y}px,0) rotate(0deg) scale(${1/plan.scaleX},${1/plan.scaleY})`,opacity:0,offset:1},
    ],{duration:plan.duration,delay:plan.delay,easing:'cubic-bezier(.25,.78,.25,1)',fill:'both'});animations.push(paper);paper.finished.then(()=>stock.remove(),()=>{});
    anim.finished.then(()=>{
      if(closed)return;
      // Opaque real card under the opaque replica, then fade only the replica.
      node.dataset.openingLanded='true';
      const fade=shell.animate([{opacity:1},{opacity:0}],{duration:OPENING_FADE_MS,fill:'forwards',easing:'ease-out'});animations.push(fade);
      fade.finished.then(()=>{if(closed)return;shell.remove();landed++;if(landed===cards.length)finish();},()=>{});
    },()=>{});
  });
  // Synchronize every card to one starting frame once the complete deck exists.
  // This ensures the first deal waits a full second, even on a slower layout.
  animations.forEach(a=>{a.pause();a.currentTime=0;});
  const startTime=document.timeline.currentTime;
  animations.forEach(a=>{a.play();if(startTime!==null)a.startTime=startTime;});
  stage.dataset.deckReady='true';
  // Snapshot actual ready layout/content after the deck shimmer, rather than
  // copying an initial skeleton state that could differ at handoff.
  holdTimer=window.setTimeout(()=>{if(closed)return;root.setAttribute('data-dashboard-opening','dealing');faces.forEach(({node,face})=>makeOpeningFace(node,face));},OPENING_HOLD_MS);
  // The actual animation promises, not a timer racing against animation frames,
  // control normal completion. This generous guard only covers interrupted APIs.
  fallback=window.setTimeout(finish,end+OPENING_FADE_MS+650);
  window.addEventListener('pointerdown',finish,{capture:true,passive:true});window.addEventListener('wheel',finish,{capture:true,passive:true});window.addEventListener('touchstart',finish,{capture:true,passive:true});window.addEventListener('keydown',finish,true);window.addEventListener('resize',finish,{passive:true});document.addEventListener('visibilitychange',visibility);
  return cleanup;
}
