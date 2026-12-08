export type GravityVector = { x: number; y: number };

/** Only the first three resting shapes use the left-side, text-clear lanes.
 * Extras still occupy the full stage. On a phone the role sits above the belt. */
export function initialShapeXs(width: number, size: number, roleLeft: number | undefined, phone: boolean): [number, number, number] {
  const w=Math.max(1,width),s=Math.max(1,size);
  const start=Math.max(s*.75,w*.19);
  const end=phone ? Math.min(w-s*.65,w*.59) : Math.max(start,Math.min(w*.615,(roleLeft??w*.70)-s*.38-18));
  const middle=Math.min(w*.43,start+(end-start)*.55);
  return [start,middle,end];
}

/** Project gravity from the natural device axes onto the displayed screen.
 * Y retains a small downwards bias to keep bodies in the visible container,
 * even when the phone is flat or upside-down. No heading or location data. */
export function phoneTiltGravity(beta: number | null, gamma: number | null, screenAngle = 0): GravityVector | null {
  if (typeof beta !== 'number'||typeof gamma !== 'number'||!Number.isFinite(beta)||!Number.isFinite(gamma))return null;
  const r=Math.PI/180,b=beta*r,g=gamma*r,a=screenAngle*r;
  const px=Math.sin(g)*Math.cos(b),py=Math.sin(b);
  const x=px*Math.cos(a)-py*Math.sin(a),y=px*Math.sin(a)+py*Math.cos(a);
  return {x:Math.max(-1.15,Math.min(1.15,x*1.35)),y:.18+.74*Math.max(0,y)};
}
