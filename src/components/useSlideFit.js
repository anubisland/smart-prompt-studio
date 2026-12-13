// Last line of defence for the slide preview: after the slide paints, if its
// content still runs past the 16:9 frame (long words, a narrow phone screen),
// zoom the slide body down step by step until it fits — the same idea as the
// PowerPoint export's per-slide font fitting.
import { useLayoutEffect } from 'react';

export const FIT_STEP = 0.06;
export const FIT_MIN = 0.55;

// Pure search: the largest scale (1, 0.94, …) at which nothing overflows.
export function findFitScale(overflowsAt) {
  let scale = 1;
  while (scale - FIT_STEP >= FIT_MIN && overflowsAt(scale)) scale = Math.round((scale - FIT_STEP) * 100) / 100;
  return scale;
}

// Measures what is actually drawn (text and other leaf elements) against the
// frame's inner box. scrollHeight was not enough: stretchy containers such as
// the table stage report their own height, so slides with room to spare were
// shrunk to 60%.
function overflowsFrame(frame, body) {
  const box = frame.getBoundingClientRect();
  const cs = getComputedStyle(frame);
  const inner = {
    top: box.top + parseFloat(cs.paddingTop) - 2,
    bottom: box.bottom - parseFloat(cs.paddingBottom) + 2,
    left: box.left + parseFloat(cs.paddingLeft) - 2,
    right: box.right - parseFloat(cs.paddingRight) + 2
  };
  for (const el of body.querySelectorAll('*')) {
    if (el.children.length) continue;
    for (const r of el.getClientRects()) {
      if (r.width && r.height && (r.bottom > inner.bottom || r.top < inner.top || r.right > inner.right || r.left < inner.left)) return true;
    }
  }
  return false;
}

export function useSlideFit(frameRef, deps) {
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const body = frame?.lastElementChild;
    if (!frame || !body || typeof window === 'undefined') return;
    const measure = (scale) => {
      body.style.zoom = String(scale);
      return overflowsFrame(frame, body);
    };
    body.style.zoom = String(findFitScale(measure));
  }, deps);
}
