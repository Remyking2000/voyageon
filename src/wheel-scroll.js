export function startWheelScroll() {
  const root = document.scrollingElement;
  if (!root) return;

  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const motion = window.matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  let frame = null;
  let target = 0;
  let position = 0;
  let lastScroll = 0;
  let lastTime = 0;

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  function animate(time) {
    if (Math.abs(window.scrollY - lastScroll) > 1) {
      stop();
      return;
    }

    const elapsed = time - lastTime;
    lastTime = time;
    position += (target - position) * (1 - Math.exp(-elapsed / 85));
    const finished = Math.abs(target - position) < 1;
    window.scrollTo({ top: finished ? target : position, behavior: "instant" });
    lastScroll = window.scrollY;
    frame = finished ? null : requestAnimationFrame(animate);
  }

  function handleWheel(event) {
    const { deltaMode, deltaX, deltaY } = event;
    // Small or fractional pixel deltas already carry the device's smooth scrolling.
    const fineDelta = deltaMode === 0 && (Math.abs(deltaY) < 50 || !Number.isInteger(deltaY));
    if (!motion.matches || !event.cancelable || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.shiftKey || deltaX || !deltaY || deltaMode === 2 || fineDelta) {
      stop();
      return;
    }

    const origin = event.target;
    if (origin instanceof Element && origin.closest("input, textarea, select, [contenteditable]")) {
      stop();
      return;
    }
    for (let element = origin; element instanceof Element && element !== root; element = element.parentElement) {
      if (element.scrollHeight > element.clientHeight && /^(auto|scroll)$/.test(getComputedStyle(element).overflowY)) {
        stop();
        return;
      }
    }

    const limit = Math.max(0, root.scrollHeight - root.clientHeight);
    if (limit === 0) return;

    event.preventDefault();
    if (frame === null || Math.abs(window.scrollY - lastScroll) > 1) {
      stop();
      target = position = lastScroll = window.scrollY;
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
    const distance = deltaMode === 1 ? deltaY * 24 : deltaY;
    if ((target - position) * distance < 0) target = position;
    target = Math.max(0, Math.min(limit, target + distance * .75));
  }

  window.addEventListener("wheel", handleWheel, { passive: false, signal });
  for (const event of ["pointerdown", "keydown", "hashchange"]) {
    window.addEventListener(event, stop, { signal });
  }
  motion.addEventListener("change", stop, { signal });

  return () => {
    lifecycle.abort();
    stop();
  };
}
