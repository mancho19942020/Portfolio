/** Geometry-driven visible fill, not a fixed small reuse pool. The estimated
 * solid area (roughly half a bounding square per glyph) targets a natural
 * packing density; the dimensions scale for large displays to keep the
 * number of live physics bodies bounded. */
export const MAX_EXTRA_SHAPES = 120;
export const SHAPES_PER_PRESS = 3;
export function heroFillGeometry(width: number, height: number, baseSize: number) {
  const w=Math.max(1,width), h=Math.max(1,height), base=Math.max(1,baseSize);
  const area=w*h;
  const dimension=Math.min(Math.min(w,h)*.42, Math.max(base*.76,Math.sqrt(area/88)));
  const solidArea=dimension*dimension*.49;
  const capacity=Math.min(MAX_EXTRA_SHAPES,Math.max(9,Math.ceil((area*.60-3*base*base*.49)/solidArea)));
  return {dimension,capacity};
}

/** Distribute sequential drops around the full width, rather than piling up
 * only beneath the top-right button. */
export function heroDropX(index:number,width:number,dimension:number) {
  const edge=dimension*.62;
  const usable=Math.max(0,width-edge*2);
  return edge+usable*((.27+index*.61803398875)%1);
}

/** Reduced-motion uses static cells covering the same stage as the physics. */
export function heroStaticPosition(index:number,width:number,height:number,dimension:number,capacity:number) {
  const columns=Math.max(1,Math.ceil(Math.sqrt(capacity*width/height)));
  const rows=Math.ceil(capacity/columns);
  const col=index%columns,row=Math.floor(index/columns);
  const margin=dimension*.49;
  const left=margin,right=Math.max(margin,width-margin),top=margin,bottom=Math.max(margin,height-margin);
  return {x:columns===1?width/2:left+(right-left)*col/(columns-1),y:rows===1?height/2:bottom-(bottom-top)*row/(rows-1),angle:index%2?.24:-.18};
}
