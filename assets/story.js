/* Picture story: scroll moves through the scenes, or press Play to watch it like a film.
   Each track is id: [[scene, x, y, scale, rotate, opacity], ...]. */
function pictureStory(tracks, sky) {
  const root = document.querySelector(".story"), stage = root.querySelector(".stage");
  const caps = [...root.querySelectorAll(".caps > li")], last = caps.length - 1;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const play = root.querySelector(".play"), bar = root.querySelector(".bar i");
  const ease = t => t * t * (3 - 2 * t), clamp = t => Math.min(1, Math.max(0, t));
  const parts = Object.entries(tracks).map(([id, keys]) => {
    const el = document.getElementById(id);
    return { el, keys, o: (el.dataset.o || "800 450").split(" ") };
  });
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const colors = sky.map(rgb);
  const art = stage.querySelector("svg");
  /* On wide screens slide the artwork right so the caption never covers it. */
  const frame = () => art.setAttribute("viewBox", matchMedia("(max-width:800px),(max-aspect-ratio:1/1)").matches ? "0 0 1600 900" : "-250 0 1600 900");
  const travel = () => root.offsetHeight - stage.offsetHeight;
  const top = () => root.getBoundingClientRect().top + scrollY;
  let now = -1;

  function draw(p) {
    for (const { el, keys, o } of parts) {
      let i = keys.findIndex(k => k[0] >= p), v;
      if (i === 0) v = keys[0].slice(1);
      else if (i < 0) v = keys[keys.length - 1].slice(1);
      else {
        const a = keys[i - 1], b = keys[i], t = (p - a[0]) / (b[0] - a[0]);
        v = a.slice(1).map((n, j) => n + (b[j + 1] - n) * t);
      }
      const [x, y, s, r, op] = v;
      el.setAttribute("transform", `translate(${x} ${y}) translate(${o[0]} ${o[1]}) rotate(${r}) scale(${s}) translate(${-o[0]} ${-o[1]})`);
      el.style.opacity = op;
      el.style.visibility = op < .01 ? "hidden" : "";
    }
    const i = Math.min(last - 1, Math.floor(p)), t = p - i;
    stage.style.setProperty("--sky", `rgb(${colors[i].map((c, j) => Math.round(c + (colors[i + 1][j] - c) * t))})`);
    stage.style.setProperty("--p", p);
    const n = Math.round(p);
    if (n !== now) { now = n; caps.forEach((c, j) => c.classList.toggle("on", j === n)); stage.dataset.scene = n; }
  }
  function update() {
    const raw = clamp((scrollY - top()) / travel()) * last, i = Math.floor(raw);
    bar.style.transform = `scaleX(${raw / last})`;
    draw(still.matches ? Math.round(raw) : i + ease(clamp((raw - i - .22) / .56)));
  }
  const go = n => scrollTo({ top: top() + travel() * n / last, behavior: "instant" });

  let timer = 0, prev = 0, pos = 0;
  function stop() { cancelAnimationFrame(timer); timer = 0; play.textContent = "Play the story"; }
  function tick(t) {
    pos += Math.min(1500, Math.max(0, t - prev)) / 8000; prev = t;      /* 8 seconds a scene */
    go(Math.min(pos, last));
    if (pos >= last) stop(); else timer = requestAnimationFrame(tick);
  }
  function start() {
    pos = clamp((scrollY - top()) / travel()) * last;
    if (pos > last - .05) pos = 0;
    prev = performance.now(); play.textContent = "Pause"; timer = requestAnimationFrame(tick);
  }
  play.addEventListener("click", () => timer ? stop() : start());
  root.querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", start));
  ["wheel", "touchmove", "keydown"].forEach(e => addEventListener(e, ev => {
    if (timer && !(e === "keydown" && ev.target.closest(".play"))) stop();
  }, { passive: true }));
  caps.forEach((c, i) => c.addEventListener("focusin", () => { if (i !== now) go(i); }));
  document.documentElement.classList.add("has-story");
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", () => { frame(); update(); });
  frame(); update();
}
