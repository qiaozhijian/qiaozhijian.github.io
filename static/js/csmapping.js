document.addEventListener("DOMContentLoaded", () => {
  // Sidebar contents: highlight the section in view; on narrow screens it opens as a drawer.
  const side = document.querySelector(".csm-side");
  if (side) {
    const toggle = side.querySelector(".csm-side-toggle");
    const links = [...side.querySelectorAll(".csm-side-links a")];
    const setOpen = (open) => { side.classList.toggle("is-open", open); toggle.setAttribute("aria-expanded", String(open)); };
    toggle.addEventListener("click", () => setOpen(!side.classList.contains("is-open")));
    links.forEach((link) => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") setOpen(false); });
    const targets = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
    const mark = () => {
      let current = targets[0];
      targets.forEach((target) => { if (target.getBoundingClientRect().top < innerHeight * 0.35) current = target; });
      links.forEach((link) => link.classList.toggle("is-current", link.getAttribute("href") === `#${current.id}`));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
  }

  // Gentle fade-in of each band; content stays visible without JavaScript or with reduced motion.
  const bands = [...document.querySelectorAll(".csm-band .csm-inner")];
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.add("csm-reveal-ready");
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-in"); reveal.unobserve(entry.target); }
    }), { threshold: 0.08 });
    bands.forEach((band) => reveal.observe(band));
  }

  // Example switchers: one panel visible at a time; nothing plays until the reader presses play.
  document.querySelectorAll("[data-switch]").forEach((group) => {
    const buttons = [...group.querySelectorAll("[data-target]")];
    const panels = [...group.querySelectorAll("[data-panel]")];
    const show = (id) => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.target === id)));
      panels.forEach((p) => {
        p.hidden = p.dataset.panel !== id;
        if (p.hidden) p.querySelectorAll("video").forEach((v) => v.pause());
      });
    };
    buttons.forEach((b) => b.addEventListener("click", () => show(b.dataset.target)));
    if (buttons.length) show(buttons[0].dataset.target);
  });

  // SD-map comparison: pick an example and an SD map.
  document.querySelectorAll("[data-sd]").forEach((box) => {
    const base = box.dataset.base;
    const examples = [...box.querySelectorAll("[data-example]")];
    const conditions = [...box.querySelectorAll("[data-condition]")];
    const label = box.querySelector("[data-label]");
    const fixed = [...box.querySelectorAll("img[data-role]")].map((i) => i.dataset.role).filter((r) => r !== "output");
    let example = examples[0].dataset.example;
    let index = 0;
    const render = () => {
      box.querySelectorAll("img[data-role]").forEach((img) => {
        const role = img.dataset.role === "output" ? conditions[index].dataset.condition : img.dataset.role;
        img.src = `${base}${example}-${role}.webp`;
      });
      label.textContent = conditions[index].dataset.text;
      examples.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.example === example)));
      conditions.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
    };
    examples.forEach((b) => b.addEventListener("click", () => { example = b.dataset.example; render(); }));
    conditions.forEach((b, i) => b.addEventListener("click", () => { index = i; render(); }));
    examples.forEach((e) => [...fixed, ...conditions.map((c) => c.dataset.condition)]
      .forEach((n) => { const img = new Image(); img.src = `${base}${e.dataset.example}-${n}.webp`; }));
    render();
  });
});
