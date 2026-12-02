/* ===== BAR: click "BAR" -> background darkens, drinks rotate in.
   Hover a drink -> it glows and its name appears.
   Click a drink -> a ticket with that drink's list appears. ===== */
(() => {
  const home = document.getElementById("home");
  const link = document.getElementById("barLink");
  if (!home || !link) return;

  /* ---------- EDIT YOUR LISTS HERE: [name, glass price, bottle price] ---------- */
  const MENU = {
    white:   { title: "White",   rows: [["Wine name", "$14", "$45"], ["Wine name", "$14", "$55"], ["Wine name", "$16", "$40"]] },
    spirits: { title: "Spirits", rows: [["Spirit name", "$12", "$70"], ["Spirit name", "$14", "$85"], ["Spirit name", "$16", "$95"]] },
    red:     { title: "Red",     rows: [["Wine name", "$15", "$45"], ["Wine name", "$15", "$45"], ["Wine name", "$18", "$58"]] },
    rose:    { title: "Rose",    rows: [["De Bortoli", "$14", "$45"], ["Turkey Flat", "$14", "$55"], ["Squealing Pig", "$14", "$40"],
                                        ["Tread Softly", "$16", "$40"], ["Cape Mentelle", "$14", "$37"], ["Yering Station", "$15", "$45"],
                                        ["Sidewood Estate", "$15", "$45"], ["Aravina Estate", "$18", "$58"], ["Château d'Esclans", "$22", "$72"]] },
    orange:  { title: "Orange",  rows: [["Wine name", "$16", "$50"], ["Wine name", "$17", "$54"], ["Wine name", "$19", "$62"]] }
  };

  /* position (x, y, w) are % of the drinks box; side = where the name appears;
     r = spin when entering; d = entrance delay */
  const GLASSES = [
    { id: "white",   x: "29%", y: "1%",  w: "33%", side: "left",  ly: "5%",  r: "-60deg", d: ".00s" },
    { id: "spirits", x: "67%", y: "0%",  w: "31%", side: "right", ly: "28%", r: "70deg",  d: ".10s" },
    { id: "red",     x: "1%",  y: "32%", w: "37%", side: "left",  ly: "12%", r: "-80deg", d: ".20s" },
    { id: "rose",    x: "44%", y: "31%", w: "43%", side: "right", ly: "38%", r: "90deg",  d: ".30s" },
    { id: "orange",  x: "17%", y: "64%", w: "44%", side: "right", ly: "52%", r: "-70deg", d: ".40s" }
  ];

  /* ---------- build the markup ---------- */
  const dim = document.createElement("div");
  dim.className = "dim";
  const water = home.querySelector(".water");
  water ? water.after(dim) : home.prepend(dim);

  const stage = document.createElement("div");
  stage.className = "bar-stage";
  stage.setAttribute("role", "group");
  stage.setAttribute("aria-label", "Drinks");

  GLASSES.forEach(g => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glass";
    b.dataset.id = g.id;
    b.dataset.side = g.side;
    b.setAttribute("aria-label", MENU[g.id].title + " – see the list");
    b.style.cssText = `--x:${g.x};--y:${g.y};--w:${g.w};--ly:${g.ly};--r:${g.r};--d:${g.d}`;
    b.innerHTML = `<img src="assets/glass-${g.id}.png" alt=""><span class="name">${MENU[g.id].title}</span>`;
    stage.appendChild(b);
  });
  home.appendChild(stage);

  const ticket = document.createElement("div");
  ticket.className = "ticket";
  ticket.setAttribute("aria-live", "polite");
  home.appendChild(ticket);

  /* ---------- behaviour ---------- */
  let activeId = null;

  function hideTicket() {
    ticket.classList.remove("show");
    stage.querySelectorAll(".glass.active").forEach(el => el.classList.remove("active"));
    activeId = null;
  }

  function showTicket(id) {
    if (activeId === id) return hideTicket();
    hideTicket();
    const m = MENU[id];
    ticket.innerHTML =
      `<h3 class="t-title">${m.title}</h3>` +
      `<div class="t-row t-head"><span></span><span>Glass</span><span>Bottle</span></div>` +
      m.rows.map(r => `<div class="t-row"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span></div>`).join("") +
      `<div class="t-end"></div>`;
    stage.querySelector(`[data-id="${id}"]`).classList.add("active");
    activeId = id;
    requestAnimationFrame(() => ticket.classList.add("show"));
  }

  function openBar() {
    home.classList.add("bar-open");
    link.setAttribute("aria-expanded", "true");
  }

  function closeBar() {
    hideTicket();
    home.classList.remove("bar-open");
    link.setAttribute("aria-expanded", "false");
  }

  stage.addEventListener("click", e => {
    const g = e.target.closest(".glass");
    if (g) showTicket(g.dataset.id);
  });

  /* click on empty space closes the ticket */
  home.addEventListener("click", e => {
    if (!e.target.closest(".glass, .ticket")) hideTicket();
  });

  link.addEventListener("click", e => {
    e.preventDefault();
    const r = home.getBoundingClientRect();
    const atHome = r.top > -innerHeight * 0.5 && r.bottom > innerHeight * 0.5;
    if (!atHome) {
      home.scrollIntoView({ behavior: "smooth" });
      setTimeout(openBar, 600);
    } else if (home.classList.contains("bar-open")) {
      closeBar();
    } else {
      openBar();
    }
  });

  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    activeId ? hideTicket() : closeBar();
  });

  /* when you scroll away from the home section the drinks leave the same way */
  addEventListener("scroll", () => {
    if (home.classList.contains("bar-open") && home.getBoundingClientRect().bottom < innerHeight * 0.35) closeBar();
  }, { passive: true });
})();
