import React, { useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { lockPageScroll, unlockPageScroll } from './SmoothScroll';
import { packVisiblePills } from './responsivePillLayout';

export type PillItem = { label: string; src?: string; darkContrast?: boolean };

const Tile: React.FC<{item: PillItem; tools?: boolean}> = ({item, tools}) => (
  <span className={`dashboard-pill quiet-pill${tools ? ' dashboard-pill--tool' : ''}`}>
    {tools && item.src && <img src={item.src} alt="" data-dark-contrast={item.darkContrast || undefined} draggable={false} />}
    <span>{item.label}</span>
  </span>
);

export function ResponsivePills({ items, rows, title, tools = false }: {items: PillItem[]; rows: number; title: string; tools?: boolean}) {
  const root = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const locked = useRef(false);
  const [layout, setLayout] = useState(() => ({rows:[[] as number[]], hidden:items.length}));

  useLayoutEffect(() => {
    const box = root.current, ruler = measure.current;
    if (!box || !ruler) return;
    let frame=0, disposed=false;
    const calculate=()=>{
      const widths=[...ruler.querySelectorAll<HTMLElement>('[data-pill-measure]')].map(el=>el.getBoundingClientRect().width);
      const more=ruler.querySelector<HTMLElement>('[data-pill-more]')?.getBoundingClientRect().width ?? 40;
      if(widths.length!==items.length || !box.clientWidth) return;
      const next=packVisiblePills(widths,box.clientWidth,rows,more,6);
      setLayout(old=>JSON.stringify(old)===JSON.stringify(next)?old:next);
    };
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(calculate);};
    calculate();
    const observer=new ResizeObserver(schedule);observer.observe(box);observer.observe(ruler);
    document.fonts?.ready.then(()=>{if(!disposed)schedule();});
    return ()=>{disposed=true;observer.disconnect();cancelAnimationFrame(frame);};
  },[items,rows]);

  useLayoutEffect(()=>()=>{if(locked.current){locked.current=false;unlockPageScroll();}},[]);
  const close=()=>dialog.current?.close();
  const open=()=>{
    if(!dialog.current || dialog.current.open)return;
    lockPageScroll(); locked.current=true;
    try{dialog.current.showModal();}catch(error){locked.current=false;unlockPageScroll();throw error;}
  };
  const closed=()=>{if(locked.current){locked.current=false;unlockPageScroll();}opener.current?.focus({preventScroll:true});};

  return <div className={`quiet-pills${tools?' quiet-pills--tools':''}`} ref={root} aria-label={title} data-max-rows={rows}>
    <div className="quiet-pills__ruler" ref={measure} aria-hidden="true" inert>
      {items.map(item=><span key={item.label} data-pill-measure><Tile item={item} tools={tools}/></span>)}
      <span className="quiet-pills__more" data-pill-more>+{items.length}</span>
    </div>
    <div className="quiet-pills__rows">
      {layout.rows.map((row,i)=><div className="quiet-pills__row" key={i}>
        {row.map(index=><Tile key={items[index].label} item={items[index]} tools={tools}/>)}
        {i===layout.rows.length-1 && layout.hidden>0 && <button ref={opener} className="quiet-pills__more" type="button" onClick={open} aria-label={`Show all ${items.length} ${title.toLowerCase()} (${layout.hidden} more)`}>+{layout.hidden}</button>}
      </div>)}
    </div>
    <dialog ref={dialog} className="quiet-pills__dialog" aria-label={title} onClose={closed} onClick={e=>{if(e.target===dialog.current)close();}}>
      <div className="quiet-pills__dialog-inner">
        <header><div><h2>{title}</h2><p>{items.length} items</p></div><button type="button" autoFocus onClick={close} aria-label="Close skills list"><X size={20}/></button></header>
        <div className="quiet-pills__all">{items.map(item=><Tile key={item.label} item={item} tools={tools}/>)}</div>
      </div>
    </dialog>
  </div>;
}
