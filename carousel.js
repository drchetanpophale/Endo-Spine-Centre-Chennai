const AUTOPLAY_MS = 3000;
const RESUME_MS = 6000;
const REWIND_MS = 450;

const track = document.querySelector("[data-carousel]");

if (track) {
  const cards = [...track.children];
  cards.forEach((card, i) => { card.dataset.n = String(i + 1).padStart(2, "0"); });

  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const index = () => Math.round(track.scrollLeft / step());
  const isSwipeable = () => track.scrollWidth > track.clientWidth + 1;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduceMotion ? "auto" : "smooth";

  let pausedUntil = 0;
  let rewinding = false;

  const pause = () => { pausedUntil = Date.now() + RESUME_MS; };
  ["pointerdown", "touchstart", "wheel", "focusin"].forEach((type) =>
    track.addEventListener(type, pause, { passive: true }));

  // Browser smooth scrolling can't be sped up, so the sweep animates scrollLeft itself
  // (with snapping switched off while it runs).
  function rewind() {
    if (reduceMotion) { track.scrollTo({ left: 0, behavior: "auto" }); return; }
    rewinding = true;
    const from = track.scrollLeft;
    const start = performance.now();
    track.style.scrollSnapType = "none";
    const tick = (now) => {
      const t = Math.min((now - start) / REWIND_MS, 1);
      track.scrollLeft = from * (1 - t);
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        track.style.scrollSnapType = "";
        rewinding = false;
      }
    };
    requestAnimationFrame(tick);
  }

  setInterval(() => {
    if (!isSwipeable() || document.hidden || rewinding || Date.now() < pausedUntil) return;
    const i = index();
    if (i >= cards.length - 1) rewind();
    else track.scrollTo({ left: (i + 1) * step(), behavior });
  }, AUTOPLAY_MS);
}