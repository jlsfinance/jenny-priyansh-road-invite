window.doriReply = function (config, context) {
  const section = document.getElementById('reply');
  section.hidden = !context.enabled('rsvp');
  if (context.signal.aborted || section.hidden) return;
  const guest = context.params.get('guest') || new URLSearchParams(location.hash.slice(1)).get('guest');
  if (guest) document.getElementById('rsvp-name').value = guest.trim().slice(0, 80);
  if (location.protocol !== 'file:') {
    document.getElementById('rsvp-notice').textContent = 'WhatsApp खुलने से पहले आपकी जानकारी परिवार के लिए सेव होगी।';
  }
  initRSVPForm(window.WEDDING_CONFIG);
};

function initRSVPForm(cfg) {
  const form = document.getElementById("wedding-rsvp-form");
  const number = cfg.rsvp?.whatsappNumber?.replace(/[^0-9]/g, "");
  if (!form || !number) return;

  const nameInput = form.elements.namedItem("name");
  const submitButton = form.querySelector('button[type="submit"]');
  nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.setCustomValidity(form.lang === "en" ? "Enter your name." : "कृपया अपना नाम लिखें।");
      nameInput.reportValidity();
      return;
    }

    const details = new FormData(form);
    const travelNumber = details.get("travelNumber").trim();
    const couple = `${cfg.groom?.firstName || "Jenny"} & ${cfg.bride?.firstName || "Priyansh"}`;
    const message = [
      `*${couple} की शादी का RSVP*`,
      "",
      `नाम: ${name}`,
      `आने की तारीख: ${details.get("arrivalDate")}`,
      `पहुँचने का समय: ${details.get("arrivalTime")} IST`,
      `मेहमानों की संख्या: ${details.get("guests")}`,
      `यात्रा का माध्यम: ${details.get("travelMode")}`
    ];
    if (travelNumber) message.push(`ट्रेन / बस नंबर: ${travelNumber}`);

    if (location.protocol !== "file:") {
      submitButton.disabled = true;
      try {
        const entry = Object.fromEntries(details);
        entry.guests = Number(entry.guests);
        const response = await fetch("/api/rsvp", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry), signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) throw Error();
      } catch {
        if (!confirm(form.closest("[lang]")?.lang === "hi" ? "जानकारी सेव नहीं हो सकी। WhatsApp से भेजें?" : "Could not save your RSVP. Continue via WhatsApp?")) return;
      } finally {
        submitButton.disabled = false;
      }
    }
    window.location.assign(`https://wa.me/${number}?text=${encodeURIComponent(message.join("\n"))}`);
  });
  submitButton.disabled = false;
}
