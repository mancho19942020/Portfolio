import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { phoneTiltGravity, type GravityVector } from './heroMotionGeometry';

type OrientationPermissions = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted'|'denied'|'prompt'> };

/** Automatically react to orientation when the browser permits it. On browsers
 * requiring explicit activation, request native permission once from the
 * existing shape-release action. No extra control or sensor-data persistence. */
export function usePhoneTilt(preview: boolean, active: boolean, reduced:boolean|null, stageRef:RefObject<HTMLDivElement|null>) {
  const gravity=useRef<GravityVector|null>(null);
  const [eligible,setEligible]=useState(false);
  const [visible,setVisible]=useState(false);
  const [denied,setDenied]=useState(false);
  const mounted=useRef(true);
  const permissionAttempted=useRef(false);
  const hasData=useRef(false);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;gravity.current=null;};},[]);
  useEffect(()=>{
    if(!preview||reduced){setEligible(false);return;}
    const pointer=window.matchMedia('(pointer: coarse)');
    const update=()=>setEligible(window.isSecureContext&&pointer.matches&&Math.min(window.innerWidth,window.innerHeight)<700&&typeof window.DeviceOrientationEvent==='function');
    update();pointer.addEventListener('change',update);window.addEventListener('resize',update,{passive:true});
    return()=>{pointer.removeEventListener('change',update);window.removeEventListener('resize',update);};
  },[preview,reduced]);
  useEffect(()=>{
    if(!eligible||!active){setVisible(false);return;}
    const node=stageRef.current?.parentElement;if(!node)return;
    const observer=new IntersectionObserver(([e])=>setVisible(e.isIntersecting),{threshold:.05});observer.observe(node);
    return()=>observer.disconnect();
  },[eligible,active,stageRef]);
  useEffect(()=>{
    if(!eligible||!active||!visible||reduced||denied){gravity.current=null;return;}
    let attached=false;
    const onOrientation=(event:DeviceOrientationEvent)=>{
      const fallbackAngle=(window as Window & {orientation?:number}).orientation;
      const angle=window.screen.orientation?.angle??fallbackAngle??0;
      const next=phoneTiltGravity(event.beta,event.gamma,angle);
      if(!next)return;
      hasData.current=true;gravity.current=next;
    };
    const stop=()=>{if(attached)window.removeEventListener('deviceorientation',onOrientation);attached=false;gravity.current=null;};
    const start=()=>{if(attached||document.hidden)return;attached=true;window.addEventListener('deviceorientation',onOrientation,{passive:true});};
    const visibility=()=>document.hidden?stop():start();
    document.addEventListener('visibilitychange',visibility);start();
    return()=>{document.removeEventListener('visibilitychange',visibility);stop();};
  },[eligible,active,visible,reduced,denied]);
  const requestIfNeeded=useCallback(()=>{
    if(!eligible||!active||reduced||denied||hasData.current||permissionAttempted.current)return;
    const permission=(window.DeviceOrientationEvent as OrientationPermissions).requestPermission;
    if(!permission)return;
    // The call must stay on the click's transient activation stack. iOS
    // decides whether a consent prompt is necessary; do not call on load.
    permissionAttempted.current=true;
    try{
      permission.call(window.DeviceOrientationEvent).then(result=>{
        if(mounted.current&&result!=='granted'){gravity.current=null;setDenied(true);}
      },()=>{if(mounted.current){gravity.current=null;setDenied(true);}});
    }catch{if(mounted.current){gravity.current=null;setDenied(true);}}
  },[eligible,active,reduced,denied]);
  return {gravity,requestIfNeeded};
}
