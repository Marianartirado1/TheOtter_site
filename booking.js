/* ===== BOOKING: click the guest check -> it grows into a form.
   "SAVE TABLE" sends it and the check flies away. ===== */
(() => {
  const section = document.getElementById("booking");
  const small = section && section.querySelector(".check");
  if (!small) return;

  /* ---------- WHERE BOOKINGS GO (set ONE of these) ----------
     ENDPOINT: a form service address, e.g. "https://formspree.io/f/abcdwxyz"
               (sends each booking to your email, no server needed)
     EMAIL:    fallback that opens the visitor's email app, e.g. "bookings@theotter.com" */
  const ENDPOINT = "";
  const EMAIL = "";

  /* ---------- build the markup ---------- */
  const overlay = document.createElement("div");
  overlay.className = "bk-overlay";
  overlay.innerHTML = `
    <form class="bk-card" role="dialog" aria-modal="true" aria-label="Book a table" novalidate>
      <button type="button" class="bk-close" aria-label="Close">✕</button>
      <h3 class="bk-title">Guest Check</h3>
      <div class="bk-head">
        <label>Date<input type="date" name="date" required></label>
        <label>Time<input type="time" name="time" required></label>
        <label>Guests<input type="number" name="guests" min="1" max="20" placeholder="2" required></label>
        <label>Name<input type="text" name="name" autocomplete="name" required></label>
        <div class="bk-ref" aria-label="Booking number"></div>
      </div>
      <div class="bk-sub">APPT - SOUP/SAL - ENTREE - VEG/POT - DESSERT - BEV</div>
      <div class="bk-paper">
        <div class="bk-lines">
          <input type="text" name="contact" placeholder="Phone or email" autocomplete="email" required aria-label="Phone or email">
          <textarea name="notes" placeholder="Anything we should know? Allergies, celebrations…" aria-label="Notes"></textarea>
        </div>
        <button type="submit" class="bk-save">Save table</button>
      </div>
      <div class="bk-msg" role="alert"></div>
      <div class="bk-foot">Thank You - Please Come Again</div>
      <input class="bk-hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
    </form>`;
  document.body.appendChild(overlay);

  const card = overlay.querySelector(".bk-card");
  const msg = overlay.querySelector(".bk-msg");
  const ref = overlay.querySelector(".bk-ref");
  const saveBtn = overlay.querySelector(".bk-save");

  const thanks = document.createElement("div");
  thanks.className = "bk-thanks";
  thanks.textContent = "Table saved. See you soon.";
  section.appendChild(thanks);

  card.elements.date.min = new Date().toISOString().slice(0, 10);

  small.tabIndex = 0;
  small.setAttribute("role", "button");
  small.setAttribute("aria-label", "Click the guest check to book a table");

  /* ---------- open / close (the check grows from, and shrinks back to, the small one) ---------- */
  function fromSmall() {
    const a = small.getBoundingClientRect(), b = card.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    return `translate(${dx}px,${dy}px) scale(${a.width / b.width}) rotate(-6deg)`;
  }

  function open() {
    if (section.classList.contains("bk-done")) return;
    ref.textContent = String(Math.floor(100000 + Math.random() * 900000));
    msg.textContent = "";
    card.classList.remove("sent");
    section.classList.add("bk-open");
    document.body.style.overflow = "hidden";
    card.style.transition = "none";
    card.style.transform = fromSmall();
    card.getBoundingClientRect();                 // force layout
    card.style.transition = "";
    overlay.classList.add("open");
    requestAnimationFrame(() => { card.style.transform = ""; });
    setTimeout(() => card.elements.date.focus({ preventScroll: true }), 450);
  }

  function close() {
    if (!overlay.classList.contains("open")) return;
    card.style.transform = fromSmall();
    overlay.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => {
      section.classList.remove("bk-open");
      card.style.transform = "";
      small.focus({ preventScroll: true });
    }, 600);
  }

  small.addEventListener("click", open);
  small.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
  });
  overlay.querySelector(".bk-close").addEventListener("click", close);
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  /* ---------- send ---------- */
  async function send(data) {
    if (ENDPOINT) {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("send failed");
    } else if (EMAIL) {
      const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join("\n");
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Table booking #" + data.booking)}&body=${encodeURIComponent(body)}`;
    } else {
      console.warn("booking.js: set ENDPOINT or EMAIL, otherwise bookings are not delivered anywhere.");
    }
  }

  card.addEventListener("submit", async e => {
    e.preventDefault();
    if (card.elements._gotcha.value) return;                 // spam trap
    if (!card.checkValidity()) {
      msg.textContent = "Please fill in the date, time, guests, name and contact.";
      card.reportValidity();
      return;
    }
    const f = card.elements;
    const data = {
      booking: ref.textContent, date: f.date.value, time: f.time.value, guests: f.guests.value,
      name: f.name.value, contact: f.contact.value, notes: f.notes.value
    };
    saveBtn.disabled = true;
    msg.textContent = "";
    try {
      await send(data);
    } catch {
      saveBtn.disabled = false;
      msg.textContent = "Sorry, that didn't send. Please try again.";
      return;
    }
    /* sent: the check flies away and doesn't come back */
    card.classList.add("sent");
    setTimeout(() => {
      overlay.classList.remove("open");
      section.classList.remove("bk-open");
      section.classList.add("bk-done");
      document.body.style.overflow = "";
      thanks.classList.add("show");
      card.reset();
      saveBtn.disabled = false;
    }, 900);
  });
})();
