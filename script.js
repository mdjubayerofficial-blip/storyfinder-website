/* ------------------------------------------------------------------
   Ei file e kono change korar dorkar nei.
   Shob content (photo, video, documentary, nam, contact) content/ folder
   er JSON file e thake, ar /admin panel theke edit kora jay.
------------------------------------------------------------------- */
(async function () {
  const load = (f) => fetch(`content/${f}.json`, { cache: "no-cache" }).then((r) => r.json());
  const [SITE, photoData, videoData, docData] = await Promise.all(
    ["site", "photos", "videos", "documentaries"].map(load)
  );
  const PHOTOS = photoData.photos || [];
  const VIDEOS = videoData.videos || [];
  const DOCUMENTARIES = docData.documentaries || [];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---------- BASIC INFO ---------- */
  document.title = `${SITE.name} — ${SITE.role}`;
  $("brand").textContent = SITE.name;
  $("heroEyebrow").textContent = SITE.role;
  // nam ta okkhor-okkhor kore animate korar jonno vag kora
  $("heroName").setAttribute("aria-label", SITE.name);
  let ci = 0;
  $("heroName").innerHTML = SITE.name.split(" ").map((word) =>
    `<span class="word" aria-hidden="true">${[...word].map((c) =>
      `<span class="ch" style="--i:${ci++}">${esc(c)}</span>`).join("")}</span>`
  ).join(" ");
  const playHero = () => requestAnimationFrame(() => $("top").classList.add("revealed"));
  if (document.body.classList.contains("intro-finished")) playHero();
  else document.addEventListener("introfinished", playHero, { once: true });
  // scrolling text band
  const band = [SITE.name, "Photography", "Videography", "Photo Documentary", "Bangladesh"]
    .map((t) => `<span>${esc(t)}<em>✦</em></span>`).join("");
  document.querySelectorAll(".marquee-track").forEach((t) => (t.innerHTML = band + band + band + band));
  $("heroTagline").textContent = SITE.tagline;
  $("heroBg").style.backgroundImage = `url("${SITE.heroImage}")`;
  $("photoIntro").textContent = SITE.photoIntro || "";
  $("videoIntro").textContent = SITE.videoIntro || "";
  $("docIntro").textContent = SITE.documentaryIntro || "";
  $("aboutImg").src = SITE.aboutImage;
  $("aboutText").innerHTML = (SITE.about || []).map((p) => `<p>${esc(p)}</p>`).join("");
  $("aboutStats").innerHTML = (SITE.stats || [])
    .map((s) => `<li><strong>${esc(s.number)}</strong><span>${esc(s.label)}</span></li>`).join("");
  $("aboutStats").hidden = !(SITE.stats || []).length;
  if (SITE.phone) $("contactPhone").innerHTML =
    `<a href="tel:${esc(SITE.phone.replace(/[^\d+]/g, ""))}">${esc(SITE.phone)}</a>`;
  $("contactIntro").textContent = SITE.contactIntro || "";
  $("contactEmail").textContent = SITE.email;
  $("contactEmail").href = `mailto:${SITE.email}`;
  $("contactPhone").textContent = SITE.phone || "";
  $("socials").innerHTML = (SITE.socials || [])
    .filter((s) => s.url)
    .map(({ name, url }) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`).join("");
  $("year").textContent = new Date().getFullYear();
  const now = new Date(), pad = (n) => String(n).padStart(2, "0");
  $("dateStamp").textContent = `'${String(now.getFullYear()).slice(2)} ${pad(now.getMonth() + 1)} ${pad(now.getDate())}`;
  $("footerName").textContent = SITE.name;

  /* ---------- PHOTOGRAPHY ---------- */
  const categories = ["All", ...new Set(PHOTOS.map((p) => p.category).filter(Boolean))];
  let currentList = PHOTOS;

  $("photoFilters").innerHTML = categories
    .map((c, i) => `<button data-cat="${esc(c)}" class="${i === 0 ? "active" : ""}">${esc(c)}</button>`).join("");

  function renderPhotos(cat) {
    currentList = cat === "All" ? PHOTOS : PHOTOS.filter((p) => p.category === cat);
    $("photoGrid").innerHTML = currentList.length
      ? currentList.map((p, i) => `
        <div class="item reveal" data-i="${i}">
          <img src="${esc(p.src)}" alt="${esc(p.title)}" loading="lazy" onload="this.classList.add('loaded')" />
          <div class="meta"><span>${esc(p.category)}${p.year ? " · " + esc(p.year) : ""}</span><h3>${esc(p.title)}</h3></div>
        </div>`).join("")
      : `<p class="empty-note">Shiggiri asche.</p>`;
    observeReveal();
  }

  $("photoFilters").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    $("photoFilters").querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderPhotos(btn.dataset.cat);
  });

  $("photoGrid").addEventListener("click", (e) => {
    const item = e.target.closest(".item");
    if (item) openLightbox(currentList, +item.dataset.i);
  });

  /* ---------- LIGHTBOX ---------- */
  let lbList = [], lbIndex = 0;
  function openLightbox(list, i) {
    lbList = list; lbIndex = i;
    showLb();
    $("lightbox").classList.add("open");
    document.body.classList.add("locked");
  }
  function showLb() {
    const p = lbList[lbIndex];
    const img = $("lbImg");
    img.classList.remove("developing");
    void img.offsetWidth; // animation abar shuru korar jonno
    img.classList.add("developing");
    img.src = p.src;
    $("lbImg").alt = p.title || p.caption || "";
    $("lbCaption").textContent = [p.title, p.caption, p.location, p.year].filter(Boolean).join(" · ");
  }
  function closeLb() { $("lightbox").classList.remove("open"); unlockIfNone(); }
  function stepLb(d) { lbIndex = (lbIndex + d + lbList.length) % lbList.length; showLb(); }
  $("lbClose").onclick = closeLb;
  $("lbPrev").onclick = () => stepLb(-1);
  $("lbNext").onclick = () => stepLb(1);
  $("lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLb(); });

  /* ---------- VIDEOGRAPHY ---------- */
  function youtubeId(url) {
    if (!url) return "";
    const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function vimeoId(url) {
    const m = (url || "").match(/vimeo\.com\/(?:video\/)?(\d+)/);
    return m ? m[1] : "";
  }
  function videoThumb(v) {
    if (v.thumbnail) return v.thumbnail;
    const yt = youtubeId(v.link);
    return yt ? `https://img.youtube.com/vi/${yt}/maxresdefault.jpg` : "";
  }

  $("videoGrid").innerHTML = VIDEOS.length
    ? VIDEOS.map((v, i) => `
      <div class="video-card reveal" data-i="${i}">
        <div class="video-thumb">
          ${videoThumb(v) ? `<img src="${esc(videoThumb(v))}" alt="${esc(v.title)}" loading="lazy" />` : ""}
          <div class="play"></div>
        </div>
        <span class="tag">${esc(v.type || "")}${v.year ? " · " + esc(v.year) : ""}</span>
        <h3>${esc(v.title)}</h3>
        <p>${esc(v.description || "")}</p>
      </div>`).join("")
    : `<p class="empty-note">Shiggiri asche.</p>`;

  $("videoGrid").addEventListener("click", (e) => {
    const card = e.target.closest(".video-card");
    if (!card) return;
    const v = VIDEOS[+card.dataset.i];
    const yt = youtubeId(v.link), vm = vimeoId(v.link);
    let html;
    if (yt) html = `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    else if (vm) html = `<iframe src="https://player.vimeo.com/video/${vm}?autoplay=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    else if (v.link && /\.(mp4|webm|mov)$/i.test(v.link)) html = `<video src="${esc(v.link)}" controls autoplay></video>`;
    else html = `<div class="video-missing">Ei video r link ekhono deya hoyni.<br/>Admin panel e ei video te YouTube / Vimeo link bosan.</div>`;
    $("videoFrame").innerHTML = html;
    $("videoModal").classList.add("open");
    document.body.classList.add("locked");
  });
  function closeVideo() { $("videoModal").classList.remove("open"); $("videoFrame").innerHTML = ""; unlockIfNone(); }
  $("vmClose").onclick = closeVideo;
  $("videoModal").addEventListener("click", (e) => { if (e.target.id === "videoModal") closeVideo(); });

  /* ---------- DOCUMENTARY ---------- */
  $("docList").innerHTML = DOCUMENTARIES.length
    ? DOCUMENTARIES.map((d) => `
      <article class="doc-card reveal" data-id="${esc(d.id)}">
        <div class="doc-cover"><img src="${esc(d.cover)}" alt="${esc(d.title)}" loading="lazy" /></div>
        <div class="doc-info">
          <span class="tag">${esc(d.location || "")}${d.year ? " · " + esc(d.year) : ""}</span>
          <h3>${esc(d.title)}</h3>
          <p>${esc(d.summary || "")}</p>
          <span class="link-arrow">View Story &rarr;</span>
        </div>
      </article>`).join("")
    : `<p class="empty-note">Shiggiri asche.</p>`;

  $("docList").addEventListener("click", (e) => {
    const card = e.target.closest(".doc-card");
    if (card) location.hash = "story/" + card.dataset.id;
  });

  function openStory(id) {
    const d = DOCUMENTARIES.find((x) => x.id === id);
    if (!d) return;
    $("storyInner").innerHTML = `
      <header class="story-hero">
        <img src="${esc(d.cover)}" alt="${esc(d.title)}" />
        <div>
          <span class="eyebrow">${esc(d.location || "")}${d.year ? " · " + esc(d.year) : ""}</span>
          <h1>${esc(d.title)}</h1>
        </div>
      </header>
      <div class="story-intro">${(d.story || [d.summary]).map((p) => `<p>${esc(p)}</p>`).join("<br/>")}</div>
      ${(d.photos || []).map((p, i) => `
        <figure class="story-frame reveal" data-i="${i}">
          <img src="${esc(p.src)}" alt="${esc(p.caption || d.title)}" loading="lazy" style="cursor:zoom-in" />
          ${p.caption ? `<p>${esc(p.caption)}</p>` : ""}
        </figure>`).join("")}
      <div class="story-end">— End of story —</div>`;
    $("storyInner").querySelectorAll(".story-frame").forEach((f) => {
      f.addEventListener("click", () => openLightbox(d.photos, +f.dataset.i));
    });
    $("story").scrollTop = 0;
    $("story").classList.add("open");
    document.body.classList.add("locked");
    observeReveal($("story"));
  }
  function closeStory() {
    $("story").classList.remove("open");
    unlockIfNone();
    if (location.hash.startsWith("#story/")) history.pushState("", document.title, location.pathname + "#documentary");
  }
  $("storyClose").onclick = closeStory;
  function route() {
    if (location.hash.startsWith("#story/")) openStory(decodeURIComponent(location.hash.slice(7)));
    else if ($("story").classList.contains("open")) { $("story").classList.remove("open"); unlockIfNone(); }
  }
  window.addEventListener("hashchange", route);

  function unlockIfNone() {
    if (!document.querySelector(".lightbox.open, .video-modal.open, .story.open")) document.body.classList.remove("locked");
  }

  /* ---------- KEYBOARD ---------- */
  document.addEventListener("keydown", (e) => {
    if ($("lightbox").classList.contains("open")) {
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowRight") stepLb(1);
      if (e.key === "ArrowLeft") stepLb(-1);
    } else if ($("videoModal").classList.contains("open") && e.key === "Escape") closeVideo();
    else if ($("story").classList.contains("open") && e.key === "Escape") closeStory();
  });

  /* ---------- NAV ---------- */
  window.addEventListener("scroll", () => $("nav").classList.toggle("scrolled", scrollY > 60), { passive: true });
  $("navToggle").onclick = () => { $("navToggle").classList.toggle("open"); $("navLinks").classList.toggle("open"); };
  $("navLinks").addEventListener("click", (e) => {
    if (e.target.tagName === "A") { $("navToggle").classList.remove("open"); $("navLinks").classList.remove("open"); }
  });

  /* ---------- REVEAL ON SCROLL ---------- */
  let io;
  function observeReveal(root) {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
      return;
    }
    io = io || new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -60px 0px" });
    (root || document).querySelectorAll(".reveal:not(.visible)").forEach((el) => io.observe(el));
  }

  /* ---------- BANGLADESH MAP ---------- */
  // pin: admin panel er map theke GeoJSON ({"type":"Point","coordinates":[lng,lat]}),
  // ba haate lekha { "lat": 23.7, "lng": 90.4 } — duitai chole.
  function readPin(pin) {
    if (!pin) return null;
    try {
      const p = typeof pin === "string" ? JSON.parse(pin) : pin;
      if (p.coordinates) return [p.coordinates[1], p.coordinates[0]];
      if (p.lat != null && p.lng != null) return [+p.lat, +p.lng];
    } catch (e) {}
    return null;
  }
  function buildMap() {
    if (!window.L || !$("bdMap")) { $("map").hidden = true; return; }
    const BD = [[20.55, 87.95], [26.7, 92.75]];
    const map = L.map("bdMap", {
      scrollWheelZoom: false, zoomSnap: 0.25, minZoom: 6, maxZoom: 15,
      attributionControl: true,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    const fit = () => map.fitBounds(BD, { padding: [10, 10] });
    fit();
    $("mapReset").onclick = () => { map.closePopup(); fit(); };
    // page scroll atkano bondho rakhte: click korle tobei scroll-zoom chalu
    map.on("click focus", () => { map.scrollWheelZoom.enable(); $("mapHint").classList.add("gone"); });
    map.on("mouseout", () => map.scrollWheelZoom.disable());

    const icon = (kind, label) => L.divIcon({
      className: `pin-wrap ${kind}`,
      html: kind === "doc"
        ? `<div class="pin"><span class="pin-label">${esc(label)}</span><div class="pin-doc"></div><span class="pin-pulse"></span></div>`
        : `<div class="pin"><span class="pin-label">${esc(label)}</span><div class="pin-photo"></div></div>`,
      iconSize: kind === "doc" ? [30, 30] : [16, 16],
      iconAnchor: kind === "doc" ? [15, 36] : [8, 8],
      popupAnchor: kind === "doc" ? [0, -36] : [0, -10],
    });
    const popup = (img, title, meta, btn) => `
      <div class="map-pop">
        ${img ? `<img src="${esc(img)}" alt="${esc(title)}" />` : ""}
        <h4>${esc(title)}</h4><p>${esc(meta)}</p>
        <button type="button">${btn}</button>
      </div>`;

    const popOpts = { autoPanPaddingTopLeft: [40, 60], autoPanPaddingBottomRight: [40, 40], maxWidth: 260 };
    const places = new Set();
    let docs = 0, shots = 0;
    DOCUMENTARIES.forEach((d) => {
      const ll = readPin(d.pin); if (!ll) return;
      docs++; places.add((d.location || "").split(",")[0].trim());
      L.marker(ll, { icon: icon("doc", d.title), riseOnHover: true }).addTo(map)
        .bindPopup(popup(d.cover, d.title, [d.location, d.year].filter(Boolean).join(" · "), "Read the story →"), popOpts)
        .on("popupopen", (e) => {
          e.popup.getElement().querySelector("button").onclick = () => { location.hash = "story/" + d.id; };
        });
    });
    const pinned = PHOTOS.filter((p) => readPin(p.pin));
    pinned.forEach((p, i) => {
      shots++; places.add((p.place || "").split(",")[0].trim());
      L.marker(readPin(p.pin), { icon: icon("photo", p.title), riseOnHover: true }).addTo(map)
        .bindPopup(popup(p.src, p.title, [p.place, p.year].filter(Boolean).join(" · "), "View photo →"), popOpts)
        .on("popupopen", (e) => {
          e.popup.getElement().querySelector("button").onclick = () => openLightbox(pinned, i);
        });
    });
    places.delete("");
    $("mapCount").textContent = `${docs} ${docs === 1 ? "story" : "stories"} · ${shots} ${shots === 1 ? "photo" : "photos"} · ${places.size} ${places.size === 1 ? "place" : "places"}`;
    // section dekha gele map er size thik kora (lazy layout)
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { map.invalidateSize(); fit(); o.disconnect(); } }).observe($("bdMap"));
  }
  buildMap();

  renderPhotos("All");
  observeReveal();
  route();
})();
