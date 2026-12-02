type Options = { duration: number; signal: AbortSignal };

// A single progress value drives both axes. Resolves only after the actual move.
export function animateSwap(elements: HTMLButtonElement[], from: number[], to: number[], { duration, signal }: Options) {
  return new Promise<boolean>((resolve) => {
    let frame = 0, elapsed = 0, previous: number | null = null, settled = false;
    const step = elements[0].getBoundingClientRect().width;
    const moving = from.filter((id) => from.indexOf(id) !== to.indexOf(id));
    const place = (order: number[]) => elements.forEach((element, id) => {
      element.style.transform = `translateX(${order.indexOf(id) * 100}%)`;
      element.style.zIndex = "";
    });
    const finish = (success: boolean) => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(frame);
      signal.removeEventListener("abort", abort);
      if (success) place(to);
      resolve(success);
    };
    const abort = () => finish(false);
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) return abort();
    const tick = (now: number) => {
      if (document.hidden) { previous = now; frame = requestAnimationFrame(tick); return; }
      if (previous !== null) elapsed += Math.min(50, now - previous);
      previous = now;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t = reduced ? 1 : Math.min(1, elapsed / duration);
      const progress = t * t * t * (t * (t * 6 - 15) + 10);
      moving.forEach((id, index) => {
        const start = from.indexOf(id), end = to.indexOf(id);
        elements[id].style.transform = `translate3d(${(start + (end - start) * progress) * step}px,${Math.sin(Math.PI * progress) * (index === 0 ? 18 : -24)}px,0)`;
        elements[id].style.zIndex = index === 0 ? "2" : "1";
      });
      if (t >= 1) finish(true);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
}
