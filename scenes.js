(() => {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver((entries) => {
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting) continue;
      target.dataset.sceneEntered = "true";
      observer.unobserve(target);
    }
  }, {threshold: 0.18});
  document.querySelectorAll("[data-scene]").forEach((scene) => observer.observe(scene));
})();
