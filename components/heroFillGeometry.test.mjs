import {test} from 'node:test';
import assert from 'node:assert/strict';
import {heroFillGeometry,heroDropX,heroStaticPosition,MAX_EXTRA_SHAPES} from './heroFillGeometry.ts';
test('fill accommodates many figures, adapts to geometry, and bounds expensive bodies',()=>{
 for(const [w,h,b] of [[320,302,80],[390,302,96],[940,373,108],[1340,430,112],[2560,850,112]]){
  const {dimension,capacity}=heroFillGeometry(w,h,b);
  assert.ok(capacity>=9 && capacity<=MAX_EXTRA_SHAPES);
  assert.ok(dimension>0&&dimension<=Math.min(w,h)*.42);
  const occupied=(capacity*dimension**2*.49+3*b*b*.49)/(w*h);
  assert.ok(occupied>=.59&&occupied<.78,`unexpected estimated fill ${occupied} for ${w}×${h}`);
 }
 assert.ok(heroFillGeometry(940,373,108).capacity>30);
 assert.ok(heroFillGeometry(1340,430,112).capacity>heroFillGeometry(390,302,96).capacity);
});
test('spawn uses both sides of the stage and remains clear of its edges',()=>{
 const xs=Array.from({length:60},(_,i)=>heroDropX(i,900,80));
 assert.ok(xs.every(x=>x>=49.6&&x<=850.4));
 assert.ok(Math.min(...xs)<90&&Math.max(...xs)>810);
});
test('reduced-motion static distribution fills all rows and stays within the stage',()=>{
 const w=390,h=302,{dimension,capacity}=heroFillGeometry(w,h,96);
 const p=Array.from({length:capacity},(_,i)=>heroStaticPosition(i,w,h,dimension,capacity));
 assert.ok(p.every(({x,y})=>x>=0&&x<=w&&y>=0&&y<=h));
 assert.ok(Math.min(...p.map(x=>x.y))<h*.25&&Math.max(...p.map(x=>x.y))>h*.75);
 assert.ok(new Set(p.map(({x,y})=>`${x},${y}`)).size===p.length);
});
