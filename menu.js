/* ===== MENU: ring the bell -> a receipt prints with the menu items ===== */
(() => {
  const section = document.getElementById("menu");
  if (!section) return;

  /* ---------- EDIT YOUR DETAILS HERE ---------- */
  const ADDRESS = ["10 Stratton St", "Newstead", "Queensland 4006"];
  const ITEMS = [
    ["Cheese & Berries plate", "$10"],
    ["Charcuterie boards", "$22"],
    ["Marinated olives", "$8"],
    ["Tinned sardines", "$10"],
    ["Oysters", "$4 P/P"],
    ["Tartar", "$25"],
    ["Prawn cocktail", "$25"]
  ];
  const FOOTER = ["Make friends", "Make Memories"];
  const LOGO = "assets/TheOtter_Logo.png";   // logo printed on the receipt
  const QR = "assets/qr.png";                // your QR code image
  const SOUND = "assets/bell.mp3";           // optional bell sound (leave the file out for silence)

  /* ---------- build the markup ---------- */
  const bell = document.createElement("button");
  bell.type = "button";
  bell.className = "bell";
  bell.setAttribute("aria-expanded", "false");
  bell.setAttribute("aria-label", "Ring the bell to see the menu");
  bell.innerHTML = `<img src="assets/bell.png" alt=""><span class="bell-label">Ring to see<br>the menu</span>`;

  const receipt = document.createElement("div");
  receipt.className = "receipt";
  receipt.setAttribute("aria-live", "polite");

  section.append(bell, receipt);

  function fillReceipt() {
    const now = new Date();
    const day = now.toLocaleDateString("en-AU", { weekday: "short" });
    const date = now.toLocaleDateString("en-AU");
    const time = now.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" }).toUpperCase();
    receipt.innerHTML = `
      <div class="receipt-paper">
        <div class="r-address">${ADDRESS.join("<br>")}</div>
        <img class="r-logo" src="${LOGO}" alt="The Otter wine bar">
        <div class="r-date">${day} &nbsp; ${date} &nbsp; ${time}</div>
        <div class="r-rule"></div>
        <div class="r-items">${ITEMS.map(i => `<div class="r-row"><span>${i[0]}</span><span>${i[1]}</span></div>`).join("")}</div>
        <div class="r-rule"></div>
        <div class="r-foot">${FOOTER.join("<br>")}</div>
        <img class="r-qr" src="${QR}" alt="QR code">
      </div>`;
  }

  /* ---------- behaviour ---------- */
  let open = false;

  function ring() {
    bell.classList.remove("ring");
    void bell.offsetWidth;              // restart the animation
    bell.classList.add("ring");
    const a = new Audio(SOUND);
    a.volume = 0.6;
    a.play().catch(() => {});           // silent if no file / blocked
  }

  function openReceipt() {
    fillReceipt();
    open = true;
    section.classList.add("receipt-open");
    bell.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => requestAnimationFrame(() => receipt.classList.add("show")));
  }

  function closeReceipt() {
    open = false;
    receipt.classList.remove("show");
    section.classList.remove("receipt-open");
    bell.setAttribute("aria-expanded", "false");
  }

  bell.addEventListener("click", () => {
    ring();
    open ? closeReceipt() : openReceipt();
  });

  /* click anywhere else in the section, or press Esc, to put the receipt away */
  section.addEventListener("click", e => {
    if (open && !e.target.closest(".bell, .receipt")) closeReceipt();
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && open) closeReceipt(); });

  /* scrolling away puts it away too */
  addEventListener("scroll", () => {
    if (!open) return;
    const r = section.getBoundingClientRect();
    if (r.bottom < innerHeight * 0.3 || r.top > innerHeight * 0.7) closeReceipt();
  }, { passive: true });
})();
