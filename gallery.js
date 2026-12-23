(() => {
  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const slides = [...gallery.querySelectorAll("[data-slide]")];
    const controls = gallery.querySelector("[data-controls]");
    const status = gallery.querySelector("[data-status]");
    const current = gallery.querySelector("[data-current]");
    const selectors = [...gallery.querySelectorAll("[data-select-slide]")];
    let active = 0;
    function show(index, announce = true) {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== active; });
      selectors.forEach((button, i) => button.setAttribute("aria-pressed", String(i === active)));
      if (current) current.textContent = new Intl.NumberFormat("en-GB", {minimumIntegerDigits:2}).format(active + 1);
      if (announce) status.textContent = (active + 1) + " of " + slides.length + ": " + slides[active].dataset.slide;
    }
    if (slides.length < 2 || !controls || !status) return;
    controls.hidden = false;
    controls.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-select-slide")) show(Number(button.dataset.selectSlide));
      if (button.hasAttribute("data-step")) show(active + Number(button.dataset.step));
    });
    controls.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      show(active + (event.key === "ArrowRight" ? 1 : -1));
    });
    show(0, false);
  });
})();
