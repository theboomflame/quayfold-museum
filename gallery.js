(() => {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const slides = [...gallery.querySelectorAll("[data-slide]")];
    const controls = gallery.querySelector("[data-controls]");
    const status = gallery.querySelector("[data-status]");
    const current = gallery.querySelector("[data-current]");
    const toggle = gallery.querySelector("[data-toggle]");
    const stage = gallery.querySelector("[data-stage]");
    const cue = gallery.querySelector("[data-cue-progress]");
    const destinations = [...gallery.querySelectorAll("[data-select-slide]")];
    const dwell = Number(gallery.dataset.interval);
    if (slides.length < 2 || !controls || !status || !toggle || !stage) return;

    let active = 0;
    let userPaused = motionPreference.matches;
    let visible = !("IntersectionObserver" in window);
    let hovering = false;
    let timer;
    let cueAnimation;
    let cueStarted = 0;
    let cueLeft = dwell;
    let cleanup;
    let outgoing;
    let swipe;
    let pointerToggleWillPause;

    function stopOutgoing() {
      window.clearTimeout(cleanup);
      if (!outgoing) return;
      outgoing.hidden = true;
      delete outgoing.dataset.frame;
      outgoing.inert = false;
      outgoing.removeAttribute("aria-hidden");
      outgoing = undefined;
    }

    function show(index, direction, announce) {
      const next = (index + slides.length) % slides.length;
      if (next === active) return;
      stopOutgoing();
      const previous = slides[active];
      const incoming = slides[next];
      gallery.dataset.direction = direction < 0 ? "back" : "forward";
      previous.dataset.frame = "out";
      previous.setAttribute("aria-hidden", "true");
      previous.inert = true;
      outgoing = previous;
      incoming.hidden = false;
      incoming.dataset.frame = "current";
      active = next;
      cleanup = window.setTimeout(stopOutgoing, motionPreference.matches ? 0 : 1900);
      destinations.forEach((button, i) => button.setAttribute("aria-pressed", String(i === active)));
      if (current) current.textContent = String(active + 1).padStart(2, "0");
      if (announce) status.textContent = (active + 1) + " of " + slides.length + ": " + incoming.dataset.slide;
    }

    function cueFrame(fraction) {
      return {transform: "scaleX(" + fraction.toFixed(4) + ")"};
    }

    function holdCue() {
      if (timer !== undefined) {
        cueLeft = Math.max(100, cueLeft - (Date.now() - cueStarted));
        window.clearTimeout(timer);
        timer = undefined;
      }
      if (cueAnimation) cueAnimation.cancel();
      if (cue) cue.style.transform = cueFrame(1 - cueLeft / dwell).transform;
    }

    function schedule() {
      holdCue();
      const playing = !userPaused && visible && !hovering && !document.hidden;
      gallery.dataset.playing = String(playing);
      toggle.textContent = userPaused ? "Play" : "Pause";
      toggle.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
      if (!playing) return;
      if (cue && typeof cue.animate === "function" && !motionPreference.matches) {
        cueAnimation = cue.animate([cueFrame(1 - cueLeft / dwell), cueFrame(1)], {
          duration: cueLeft,
          fill: "forwards",
          easing: "linear"
        });
      }
      cueStarted = Date.now();
      timer = window.setTimeout(() => {
        timer = undefined;
        cueLeft = dwell;
        show(active + 1, 1, false);
        schedule();
      }, cueLeft);
    }

    function select(index, direction) {
      userPaused = true;
      holdCue();
      cueLeft = dwell;
      show(index, direction, true);
      schedule();
    }

    gallery.dataset.motion = "on";
    slides[0].dataset.frame = "first";
    controls.hidden = false;
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) gallery.dataset.primed = "true";
        schedule();
      }, {threshold: 0.3});
      observer.observe(stage);
    }
    controls.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button") === toggle) pointerToggleWillPause = !userPaused;
    });
    controls.addEventListener("pointercancel", () => { pointerToggleWillPause = undefined; });
    controls.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button === toggle) {
        userPaused = event.detail > 0 && pointerToggleWillPause !== undefined ? pointerToggleWillPause : !userPaused;
        pointerToggleWillPause = undefined;
        if (!userPaused) hovering = false;
        schedule();
      } else if (button.hasAttribute("data-select-slide")) {
        const index = Number(button.dataset.selectSlide);
        select(index, index >= active ? 1 : -1);
      } else if (button.hasAttribute("data-step")) {
        const step = Number(button.dataset.step);
        select(active + step, step);
      }
    });
    // When a reader tabs into the carousel, rotating content must stay stopped.
    gallery.addEventListener("focusin", () => {
      userPaused = true;
      schedule();
    });
    gallery.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      schedule();
    });
    gallery.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      hovering = false;
      schedule();
    });
    controls.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      select(active + step, step);
    });
    stage.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" && !event.target.closest("a,button")) swipe = [event.clientX, event.clientY];
    });
    stage.addEventListener("pointercancel", () => { swipe = undefined; });
    stage.addEventListener("pointerup", (event) => {
      if (!swipe) return;
      const [x, y] = swipe;
      swipe = undefined;
      const distance = event.clientX - x;
      const vertical = event.clientY - y;
      if (Math.abs(distance) < 50 || Math.abs(distance) < Math.abs(vertical) * 1.5) return;
      const step = distance < 0 ? 1 : -1;
      select(active + step, step);
    });
    document.addEventListener("visibilitychange", schedule);
    motionPreference.addEventListener("change", (event) => {
      if (event.matches) userPaused = true;
      schedule();
    });
    schedule();
  });
})();
