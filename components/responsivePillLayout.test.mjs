import {test} from 'node:test';
import assert from 'node:assert/strict';
import {packVisiblePills} from './responsivePillLayout.ts';

test('fits two rows without duplicates and reserves a visible overflow button',()=>{
  const widths=[72,84,97,88,66,91,82,70,110];
  const result=packVisiblePills(widths,260,2,36,6);
  const indices=result.rows.flat();
  assert.deepEqual(indices,[...Array(indices.length).keys()]);
  assert.equal(result.hidden,widths.length-indices.length);
  assert.ok(result.rows.length<=2);
  result.rows.forEach((row,i)=>{
    const sizes=row.reduce((s,j)=>s+widths[j],0)+Math.max(row.length-1,0)*6;
    const reserve=i===result.rows.length-1&&result.hidden>0?36+(row.length?6:0):0;
    assert.ok(sizes+reserve<=260);
  });
});
test('a wider one-row section exposes more tags, with no duplicate tags or overflow',()=>{
  const widths=[106,88,116,136,95,100];
  const narrow=packVisiblePills(widths,285,1,38);
  const wide=packVisiblePills(widths,575,1,38);
  assert.equal(narrow.rows.length,1);assert.equal(wide.rows.length,1);
  assert.ok(wide.hidden<narrow.hidden);
  assert.equal(packVisiblePills(widths,720,1,38).hidden,0);
});
test('an oversized first item keeps the overflow action rather than clipping it',()=>{
  assert.deepEqual(packVisiblePills([280,70],180,1,38),{rows:[[]],hidden:2});
});
