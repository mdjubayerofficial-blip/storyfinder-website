/* ------------------------------------------------------------------
   Creative effects: film intro, viewfinder timer, custom cursor,
   Polaroid 3D tilt, documentary parallax.
   Ei file e kono change korar dorkar nei.
------------------------------------------------------------------- */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  /* ---------- FILM COUNTDOWN INTRO (protita visit e ekbar) ---------- */
  function finishIntro() {
    if (document.body.classList.contains("intro-finished")) return;
    $("intro").classList.add("done");
    document.body.classList.add("intro-finished");
    document.dispatchEvent(new Event("introfinished"));
  }
  let seen = false;
  try { seen = sessionStorage.getItem("introSeen") === "1"; sessionStorage.setItem("introSeen", "1"); } catch (e) {}
  if (reduce || seen) {
    $("intro").style.display = "none";
    finishIntro();
  } else {
    let n = 3;
    const tick = setInterval(() => {
      n -= 1;
      if (n > 0) $("introNum").textContent = n;
      else { clearInterval(tick); finishIntro(); }
    }, 800);
    $("intro").addEventListener("click", () => { clearInterval(tick); finishIntro(); });
  }

  /* ---------- VIEWFINDER REC TIMER ---------- */
  const start = Date.now(), pad = (x) => String(x).padStart(2, "0");
  setInterval(() => {
    const s = Math.floor((Date.now() - start) / 1000);
    $("vfTime").textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }, 1000);

  /* ---------- CUSTOM CURSOR (shudhu mouse thakle) ---------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce) {
    document.body.classList.add("has-cursor");
    const cur = $("cursor"), label = $("cursorLabel");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cur.classList.remove("hidden"); }, { passive: true });
    document.addEventListener("mouseleave", () => cur.classList.add("hidden"));
    (function loop() {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cur.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    })();
    const labels = [[".masonry .item", "VIEW"], [".video-card", "PLAY"], [".doc-card", "READ"], [".story-frame", "VIEW"]];
    document.addEventListener("mouseover", (e) => {
      const t = e.target;
      const hit = labels.find(([sel]) => t.closest(sel));
      cur.classList.toggle("label", !!hit);
      label.textContent = hit ? hit[1] : "";
      cur.classList.toggle("link", !hit && !!t.closest("a, button"));
      cur.classList.toggle("on-dark", !!t.closest(".section-dark, .hero, .lightbox, .video-modal, .marquee-reverse, .intro"));
      cur.classList.toggle("hidden", !!t.closest(".lightbox.open img, iframe"));
    });
  }

  /* ---------- POLAROID 3D TILT ---------- */
  document.addEventListener("mousemove", (e) => {
    const item = e.target.closest && e.target.closest(".masonry .item");
    if (!item || reduce) return;
    const r = item.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    item.style.setProperty("--ry", `${(px - 0.5) * 16}deg`);
    item.style.setProperty("--rx", `${(0.5 - py) * 16}deg`);
    item.style.setProperty("--gx", `${px * 100}%`);
    item.style.setProperty("--gy", `${py * 100}%`);
  }, { passive: true });

  /* ---------- DOCUMENTARY PARALLAX ---------- */
  if (!reduce) {
    let ticking = false;
    const update = () => {
      document.querySelectorAll(".doc-cover").forEach((c) => {
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const progress = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1
        c.querySelector("img").style.setProperty("--py", `${progress * -40}px`);
      });
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  }
})();
