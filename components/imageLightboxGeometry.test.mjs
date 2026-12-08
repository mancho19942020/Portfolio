import test from 'node:test';
import assert from 'node:assert/strict';
import { FIT_VIEW, MAX_SCALE, fitImage, boundView, panView, zoomView, resizeView } from './imageLightboxGeometry.ts';

const viewport = { width: 1200, height: 720 };
const wide = { viewport, fit: fitImage({ width: 12000, height: 3000 }, viewport) };
const portrait = { viewport, fit: fitImage({ width: 1600, height: 6000 }, viewport) };
const centre = { x: 0, y: 0 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);

test('fit preserves aspect, puts the entire wide or portrait image inside the full canvas', () => {
  assert.equal(wide.fit.width, 1176);
  assert.equal(wide.fit.height, 294);
  near(portrait.fit.width / portrait.fit.height, 1600 / 6000);
  near(portrait.fit.height, 696);
  assert.deepEqual(boundView({ scale: 1, x: 400, y: -400 }, wide), FIT_VIEW);
});

test('350% pan retains zoom and makes all four corners reachable, without blank overscroll', () => {
  const zoomed = zoomView(FIT_VIEW, 3.5, centre, centre, wide);
  const xLimit = (wide.fit.width * 3.5 - viewport.width) / 2;
  const yLimit = (wide.fit.height * 3.5 - viewport.height) / 2;
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const corner = panView(zoomed, { x: x * 1e6, y: y * 1e6 }, wide);
    assert.deepEqual(corner, { scale: 3.5, x: x * xLimit, y: y * yLimit });
    assert.equal(panView(corner, { x: -x * 50, y: 0 }, wide).scale, 3.5);
  }
});

test('when an axis fits, it remains centred while the overflowing axis can pan', () => {
  const pan = panView({ scale: 2, x: 0, y: 0 }, { x: 800, y: 800 }, portrait);
  assert.equal(pan.x, 0);
  assert.equal(pan.y, (portrait.fit.height * 2 - viewport.height) / 2);
});

test('wheel zoom keeps the pixel under its cursor unless the image hits a bound', () => {
  const old = { scale: 5, x: -300, y: 50 };
  const anchor = { x: 180, y: -100 };
  const next = zoomView(old, 6, anchor, anchor, wide);
  near((anchor.x - old.x) / old.scale, (anchor.x - next.x) / next.scale);
  near((anchor.y - old.y) / old.scale, (anchor.y - next.y) / next.scale);
});

test('pinch translates between old and new midpoints while preserving the anchored pixel', () => {
  const old = { scale: 5, x: -300, y: 50 };
  const from = { x: 100, y: 30 };
  const to = { x: 160, y: 70 };
  const next = zoomView(old, 7, from, to, wide);
  near((from.x - old.x) / old.scale, (to.x - next.x) / next.scale);
  near((from.y - old.y) / old.scale, (to.y - next.y) / next.scale);
});

test('reset and zoom-out to fit return exactly to centred 100%; zoom cannot exceed 1600%', () => {
  const next = zoomView({ scale: 3.5, x: 50, y: 50 }, 0.8, centre, centre, wide);
  assert.deepEqual(next, FIT_VIEW);
  assert.equal(zoomView(FIT_VIEW, 1000, centre, centre, wide).scale, MAX_SCALE);
});

test('mobile rotation preserves scale and image-relative centre subject to bounds', () => {
  const natural = { width: 12000, height: 3000 };
  const mobile = { width: 390, height: 580 };
  const landscape = { width: 844, height: 280 };
  const old = { scale: 12, x: -350, y: 50 };
  const oldFit = fitImage(natural, mobile);
  const fit = fitImage(natural, landscape);
  const next = resizeView(old, oldFit, { viewport: landscape, fit });
  assert.equal(next.scale, 12);
  near(next.x / fit.width, old.x / oldFit.width);
  near(next.y / fit.height, old.y / oldFit.height);
});
