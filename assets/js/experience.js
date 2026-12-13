const isHindi = () => document.documentElement.lang === "hi";

const translations = {
  "SKIP >": "आगे बढ़ें", "OPEN THE INVITATION": "निमंत्रण खोलें",
  "Family of Jenny": "जेनी का परिवार", "Family of Priyansh": "प्रियांश का परिवार",
  "cordially invite you to grace the auspicious occasion of the wedding celebration of": "आपको सपरिवार सादर आमंत्रित करते हैं",
  JENNY: "जेनी", PRIYANSH: "प्रियांश", With: "संग",
  "D/o Mrs. Pushpa and Suresh Rathi": "श्रीमती पुष्पा एवं श्री सुरेश राठी की सुपुत्री",
  "S/o Mrs. Rekha and Rajesh Kela": "श्रीमती रेखा एवं श्री राजेश केला के सुपुत्र",
  "and to bless the couple as they embark upon their beautiful journey of togetherness.": "इस शुभ विवाह में पधारकर नवयुगल को अपना आशीर्वाद दें।",
  "SCROLL DOWN": "नीचे देखें", "SAVE THE DATE": "शादी की तारीख",
  "Jenny Weds Priyansh": "जेनी संग प्रियांश", "15 & 16 February 2027": "15 और 16 फ़रवरी 2027",
  "Arawali Ananta • Sadadi, Rajasthan": "अरावली अनंता • सादड़ी, राजस्थान",
  "✨ SCRATCH TO REVEAL THE DATE ✨": "✨ तारीख देखने के लिए स्क्रैच करें ✨",
  "🎉 We can't wait to celebrate with you!": "🎉 आपके आने का इंतज़ार रहेगा!",
  "WEDDING TIMELINE": "विवाह कार्यक्रम", "15–16 February 2027": "15–16 फ़रवरी 2027",
  "Check-in & Welcome": "आगमन एवं स्वागत", "Arawali Ananta": "अरावली अनंता",
  "Vinayak Sthapna": "विनायक स्थापना", Carnival: "कार्निवल", Sangeet: "संगीत",
  Mandhetani: "मांढेतणी", "Baraat Procession": "बारात प्रस्थान",
  "Barat Swagat & Jaimala": "बारात स्वागत एवं जयमाला", Reception: "स्वागत समारोह", Phere: "फेरे",
  "Pool Side": "पूल के पास", "Resort Porch": "रिसॉर्ट का मुख्य द्वार", "Grand Lawn": "ग्रैंड लॉन",
  "CAPTURED MOMENTS": "यादगार पल", "Our Gallery": "हमारी तस्वीरें",
  "CELEBRATE WITH US": "हमारी खुशियों में शामिल हों", "The Functions": "शुभ आयोजन",
  "DAY ONE • MORNING": "पहला दिन • सुबह", "DAY ONE • MIDDAY": "पहला दिन • दोपहर",
  "DAY ONE • EVENING": "पहला दिन • शाम", "DAY TWO • MIDDAY": "दूसरा दिन • दोपहर",
  "DAY TWO • TWILIGHT": "दूसरा दिन • सांझ", "DAY TWO • EVENING": "दूसरा दिन • शाम",
  "DAY TWO • GALA NIGHT": "दूसरा दिन • रात्रि भोज", "DAY TWO • NIGHT": "दूसरा दिन • रात",
  "Royal Dhol & Celebratory March": "ढोल की थाप पर बारात", "Starlit Toast & Candlelight Feast": "तारों की छाँव में रात्रि भोज",
  "Sacred Vows Under the Sky": "अग्नि के साक्षी सात वचन",
  "Attire: Shades of Yellow & Ivory": "परिधान • पीला और आइवरी",
  "Attire: Royal Ethnic & Safas": "परिधान • पारंपरिक पोशाक और साफ़ा",
  "Attire: Black Tie & Regal Couture": "परिधान • औपचारिक एवं शाही",
  "Attire: Traditional Heritage Silks": "परिधान • पारंपरिक रेशमी पोशाक",
  "Farewell with Blessings": "आशीर्वाद संग विदाई",
  "Three days together, memories for a lifetime. Leave us with your blessings.": "तीन दिन साथ, जीवन भर की यादें। आपका आशीर्वाद बना रहे।",
  "JENNY & PRIYANSH": "जेनी और प्रियांश", On: "दिन", Wednesday: "बुधवार", "17th": "17",
  "FEBRUARY 2027": "फ़रवरी 2027", Morning: "सुबह", VENUE: "स्थान", "Brunch – Pool Side": "पूल के पास नाश्ता",
  "Brunch and check-out": "नाश्ता और प्रस्थान", "Thank you for making these days ours to remember. Travel safe.": "इन पलों को यादगार बनाने के लिए धन्यवाद। आपकी यात्रा मंगलमय हो।",
  "JOIN US AT": "विवाह स्थल", "Sadadi (Sadri), Rajasthan": "सादड़ी, राजस्थान",
  "Nearest Airport": "नज़दीकी हवाई अड्डा", "Udaipur Maharana Pratap Airport (UDR) — approx. 60 km": "महाराणा प्रताप हवाई अड्डा, उदयपुर • लगभग 60 किमी",
  "Nearest Railway Station": "नज़दीकी रेलवे स्टेशन", "Falna Railway Station — 28 km, roughly 35 minutes by road": "फालना रेलवे स्टेशन • 28 किमी, सड़क से लगभग 35 मिनट",
  Weather: "मौसम", "February evenings in the Aravalli hills are pleasantly cool. Carry a light shawl or jacket.": "फ़रवरी की शामें ठंडी होती हैं। हल्की शॉल या जैकेट साथ रखें।",
  "For Any Help": "सहायता के लिए", "Reach out to our family hospitality desk": "परिवार से संपर्क करें",
  "Jenny's Family Desk": "जेनी का परिवार", "Priyansh's Family Desk": "प्रियांश का परिवार",
  "Pack your bags and join us for the celebration": "हम आपके स्वागत के लिए तैयार हैं",
  "GET DIRECTIONS": "रास्ता देखें", "Add to calendar": "कैलेंडर में जोड़ें",
  "Send your details": "अपनी जानकारी भेजें", "Your name *": "आपका नाम *", "Full name": "पूरा नाम",
  "Arrival date *": "आने की तारीख *", "Select date": "तारीख चुनें", "15 February": "15 फ़रवरी", "16 February": "16 फ़रवरी",
  "Arrival time *": "पहुँचने का समय *", "Local time (IST)": "स्थानीय समय (IST)",
  "How many guests? *": "कितने लोग आएँगे? *", "Select guest count": "मेहमानों की संख्या चुनें",
  "How will you travel? *": "आप कैसे आ रहे हैं? *", "Select travel mode": "यात्रा का माध्यम चुनें",
  "Car / taxi": "कार / टैक्सी", Train: "ट्रेन", Bus: "बस", Flight: "फ़्लाइट", Local: "स्थानीय", Other: "अन्य",
  "Train / bus number": "ट्रेन / बस नंबर", "(optional)": "(वैकल्पिक)", "If applicable": "यदि लागू हो",
  "Send RSVP": "अपना RSVP भेजें", "* Required": "* ज़रूरी जानकारी",
  "Your details will be saved for the family before WhatsApp opens.": "WhatsApp खुलने से पहले आपकी जानकारी परिवार के लिए सेव होगी।"
};

function hindiText(text) {
  if (Object.hasOwn(translations, text)) return translations[text];
  return text.replace(/(1[56]) Feb(?:ruary)?/g, "$1 फ़रवरी").replace(/onwards/i, "से")
    .replace(" to ", " से ").replace("INDIA ", "भारत ");
}

function initExperience(cfg) {
  const params = new URLSearchParams(location.hash.slice(1));
  const guest = (params.get("guest") || new URLSearchParams(location.search).get("guest") || "").trim().slice(0, 80);
  const greeting = document.getElementById("guest-greeting");
  if (guest) {
    greeting.hidden = false;
    document.getElementById("rsvp-name").value = guest;
  }
  addCalendarLinks(cfg);
  if (location.protocol !== "file:") {
    setText("rsvp-notice", "Your details will be saved for the family before WhatsApp opens.");
  }
  const button = document.getElementById("language");
  const english = Object.fromEntries(Object.entries(translations).map(([en, hi]) => [hi, en]));
  const labels = [];
  for (const option of document.querySelectorAll("option")) option.value = option.value;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const original = node.data.trim();
    if (!original || node.parentElement.closest("script,style,svg,#language")) continue;
    const en = english[original] || original;
    const hi = hindiText(en);
    if (en !== hi) labels.push({node, en, hi, rsvp: !!node.parentElement.closest("#rsvp")});
  }
  function render(lang, formLanguage = lang) {
    document.documentElement.lang = lang;
    document.getElementById("rsvp").lang = formLanguage;
    document.getElementById("wedding-rsvp-form").lang = formLanguage;
    button.textContent = isHindi() ? "English" : "हिन्दी";
    document.title = isHindi() ? "जेनी संग प्रियांश • विवाह निमंत्रण" : cfg.pageTitle;
    for (const item of labels) item.node.data = item[item.rsvp ? formLanguage : lang] + " ";
    if (guest) greeting.textContent = isHindi() ? "प्रिय " + guest + "," : "Dear " + guest + ",";
    document.getElementById("rsvp-name").placeholder = formLanguage === "hi" ? "पूरा नाम" : "Full name";
    document.getElementById("rsvp-travel-number").placeholder = formLanguage === "hi" ? "यदि लागू हो" : "If applicable";
    document.dispatchEvent(new Event("languagechange"));
    updateClock();
    window.ScrollTrigger?.refresh();
  }
  button.onclick = () => render(isHindi() ? "en" : "hi");
  render(params.get("lang") === "hi" ? "hi" : "en", params.get("lang") === "en" ? "en" : "hi");
  setInterval(updateClock, 1000);
}

function updateClock() {
  const timer = document.getElementById("countdown");
  const remaining = Math.ceil((Date.parse("2027-02-15T06:00:00+05:30") - Date.now()) / 1000);
  if (remaining <= 0) {
    timer.hidden = true;
    return;
  }
  const units = isHindi() ? ["दिन","घंटे","मिनट","सेकंड"] : ["Days","Hours","Minutes","Seconds"];
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  timer.innerHTML = values.map((v,i) => `<span><b>${String(v).padStart(2,"0")}</b>${units[i]}</span>`).join("");
}

function addCalendarLinks(cfg) {
  const entries = cfg.timeline.events;
  function timestamp(day, hour, minute, period) {
    const hours = Number(hour) % 12 + (period === "PM" ? 12 : 0);
    const instant = new Date(Date.UTC(2027, 1, day, hours, Number(minute) - 330));
    return instant.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  }
  function add(parent, event, index) {
    const day = parseInt(event.dateTime, 10);
    const times = [...event.dateTime.matchAll(/(\d+):(\d+) (AM|PM)/g)].map(match => timestamp(day, ...match.slice(1)));
    const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Jenny Priyansh//Wedding//EN","BEGIN:VEVENT",
      "UID:jp-202702-" + index + "@jenny-priyansh-road-invite.vercel.app",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART:" + times[0]];
    if (times[1]) lines.push("DTEND:" + times[1]);
    lines.push("SUMMARY:" + event.title + " - Jenny & Priyansh",
      "LOCATION:" + (event.venue && event.venue !== cfg.venue.title ? event.venue + " - " : "") + "Arawali Ananta Sadri",
      "BEGIN:VALARM","TRIGGER:-PT30M","ACTION:DISPLAY","DESCRIPTION:" + event.title,
      "END:VALARM","END:VEVENT","END:VCALENDAR","");
    const link = document.createElement("a");
    link.className = "calendar-link";
    link.textContent = "Add to calendar";
    link.href = URL.createObjectURL(new Blob([lines.join("\r\n")], {type:"text/calendar;charset=utf-8"}));
    link.download = "Jenny-Priyansh-" + event.title.replace(/[^a-z0-9]+/gi,"-") + ".ics";
    parent.appendChild(link);
  }
  document.querySelectorAll(".timeline-card").forEach((card,i) => add(card,entries[i],i));
  document.querySelectorAll(".function-card-arch").forEach((card,i) => {
    const index = entries.findIndex(event => event.title === cfg.functions.cards[i].title);
    if (index >= 0) add(card,entries[index],index);
  });
  add(document.querySelector(".farewell-venue-wrap"), {title:cfg.farewell.title,dateTime:"17 Feb | 8:00 AM to 11:00 AM",venue:"Pool Side"},entries.length);
}
