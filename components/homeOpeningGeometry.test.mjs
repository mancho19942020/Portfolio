import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openingVisible,planDashboardOpening,OPENING_HOLD_MS} from './dashboardOpening.ts';
import {initialShapeXs,phoneTiltGravity} from './heroMotionGeometry.ts';

test('responsive deck starts cards on a shared small stack and orders their landing',()=>{
 const vp={left:0,top:57,width:1440,height:943};const rects=[{left:4,top:61,width:940,height:369},{left:950,top:61,width:483,height:176},{left:4,top:434,width:469,height:138}];
 const plans=rects.map((r,i)=>planDashboardOpening(r,vp,i));
 const centers=plans.map((a,i)=>[rects[i].left+rects[i].width/2+a.x,rects[i].top+rects[i].height/2+a.y]);
 assert.ok(centers.every(([x,y])=>Math.abs(x-vp.width/2)<20&&y>300&&y<550));assert.ok(plans.every((p,i)=>Math.abs(rects[i].width*p.scaleX-190)<1&&Math.abs(p.deckHeight/p.deckWidth-1.42)<.001&&p.duration===650));assert.equal(plans[0].delay,1000);assert.ok(plans[2].delay>plans[1].delay);assert.equal(openingVisible({left:950,top:1100,width:483,height:176},vp),false);
});
test('mobile deck only animates visible/peek cards, not off-screen items',()=>{
 const vp={left:0,top:57,width:390,height:787};const first={left:4,top:401,width:335,height:172},peek={left:343,top:401,width:335,height:172};
 assert.equal(openingVisible(first,vp),true);assert.equal(openingVisible(peek,vp),true);assert.equal(openingVisible({...peek,left:682},vp),false);const plan=planDashboardOpening(first,vp,0);assert.ok(plan.scaleX<1&&plan.delay===OPENING_HOLD_MS);assert.equal(plan.deckWidth,156);assert.ok(plan.deckHeight>plan.deckWidth);
});
test('initial shapes keep the circle clear of desktop title and fit on mobile',()=>{
 for(const [w,s,left] of [[1340,112,925],[940,108,645],[675,76,414],[765,76,500]]){const a=initialShapeXs(w,s,left,false);assert.ok(a[0]<a[1]&&a[1]<a[2]);assert.ok(a[2]+s*.38+17<=left);assert.ok(a.every(x=>x<w*.65));}
 const phone=initialShapeXs(312,58,100,true);assert.ok(phone.every(x=>x>29&&x<312*.65));assert.ok(phone[2]-phone[1]>40);
});
test('phone tilt projects opposite sideways angles, pitch and landscape into bounded gravity',()=>{
 assert.equal(phoneTiltGravity(null,30),null);assert.equal(phoneTiltGravity(NaN,30),null);const right=phoneTiltGravity(45,30),left=phoneTiltGravity(45,-30);assert.ok(right.x>0&&left.x<0&&Math.abs(right.x+left.x)<1e-8);assert.ok(phoneTiltGravity(90,0).y>phoneTiltGravity(0,0).y);assert.ok(phoneTiltGravity(90,0,90).x<-.9);assert.ok(phoneTiltGravity(-90,0).y>=.18);
});
