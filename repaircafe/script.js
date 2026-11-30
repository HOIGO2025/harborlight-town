// Harborlight Repair Café — page script.
// One page object, App.page, holds the services, the session dates and the demo booking
// form. The page's own form and the agent's actions share these methods and rules.
// Harborlight is a fictional town; this is a demonstration, not a real repair café.

export const CAFE = {
  name: "Harborlight Repair Café",
  town: "Harborlight",
  tagline: "Bring it broken. Leave with it working.",
  about: "A volunteer-run repair café in Harborlight. Residents bring broken appliances, clothes, bikes and furniture, and volunteer fixers help repair them for free; parts are charged at cost. It is about keeping things in use instead of throwing them away.",
  location: "The Old Net Loft, 3 Gull Lane, Harborlight",
  sessions: "Second and fourth Saturday of each month, 10:00–14:00",
  rules: [
    "Free to bring an item; parts are charged at cost.",
    "One item per person per session, while volunteer time allows.",
    "No guarantee: a fixer may find an item unsafe or not repairable.",
    "Electrical items are checked before use where a volunteer is qualified.",
  ],
  contact: "Sign in at the door on the day. There is no online payment.",
  note: "Demo site: bookings are recorded in this browser tab only and are not sent anywhere.",
};

export const SERVICES = [
  { id: "small-appliance", name: "Small appliance repair", category: "Electrical", description: "Toasters, kettles, lamps: plugs, fuses and simple wiring.", bring: "The item and its cable.", fixer: "Electrical bench" },
  { id: "textiles", name: "Sewing & textile mending", category: "Textiles", description: "Hems, zips, patches and small alterations.", bring: "The garment and any matching thread.", fixer: "Textile table" },
  { id: "bikes", name: "Bicycle tune-up", category: "Bikes", description: "Brakes, gears, punctures and a chain check.", bring: "The bike.", fixer: "Bike stand" },
  { id: "electronics", name: "Electronics soldering", category: "Electrical", description: "Loose jacks, simple board repairs and cable re-soldering.", bring: "The device and its charger.", fixer: "Electrical bench" },
  { id: "sharpening", name: "Knife & tool sharpening", category: "Tools", description: "Kitchen knives, secateurs and chisels. No serrated knives.", bring: "The items to sharpen.", fixer: "Sharpening bench" },
  { id: "furniture", name: "Furniture glue-up", category: "Furniture", description: "Wobbly chairs, loose joints and small fixes.", bring: "The piece, if you can carry it.", fixer: "Woodwork bench" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The next four session Saturdays (2nd and 4th Saturday of each month from today). */
export function upcomingSessions(from = new Date()) {
  const out = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), 1);
  for (let guard = 0; guard < 8 && out.length < 4; guard += 1) {
    for (const nth of [2, 4]) {
      const d = nthSaturday(cursor.getFullYear(), cursor.getMonth(), nth);
      if (d >= new Date(from.getFullYear(), from.getMonth(), from.getDate())) {
        out.push({
          date: iso(d),
          weekday: `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
        });
      }
    }
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return out.slice(0, 4);
}

function nthSaturday(year, month, nth) {
  const d = new Date(year, month, 1);
  let count = 0;
  while (d.getMonth() === month) {
    if (d.getDay() === 6) {
      count += 1;
      if (count === nth) {
        return new Date(d);
      }
    }
    d.setDate(d.getDate() + 1);
  }
  return new Date(year, month, 1);
}

export function iso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * The one page object. Methods validate their whole input, change nothing on refusal,
 * and return {ok:false, reason, field} instead of throwing.
 */
export class App {
  constructor() {
    this.bookings = [];
    this.lastBooking = null;
    this.version = 0;
  }

  start() {
    App.renderCafe();
    App.renderServices();
    App.fillServiceSelect();
    App.fillSessionSelect();
    App.wireForm();
  }

  getState() {
    return {
      cafe: { ...CAFE, rules: [...CAFE.rules] },
      sessions: upcomingSessions(),
      version: this.version,
      services: SERVICES.map((s) => ({ ...s })),
      categories: [...new Set(SERVICES.map((s) => s.category))],
      bookingCount: this.bookings.length,
      lastBooking: this.lastBooking ? { ...this.lastBooking } : null,
      canDo: [
        "describe the repair café, its rules and its session dates",
        "list the kinds of repair the volunteers offer",
        "read one service's description and what to bring",
        "record a demo repair booking in this tab",
      ],
      cannotDo: [
        "take payment or charge for parts",
        "send, confirm or cancel a real booking",
        "guarantee a repair, or judge an item without seeing it",
        "repair an item online",
        "hold a slot beyond the demo booking in this tab",
      ],
    };
  }

  catalogIds() {
    return SERVICES.map((s) => s.id);
  }

  searchServices(args) {
    const query = String(args?.query ?? "").trim().toLowerCase();
    const category = String(args?.category ?? "").trim().toLowerCase();
    if (!query && !category) {
      return { ok: false, reason: "Give a word to search for, or a category." };
    }
    const results = SERVICES.filter((s) => {
      const hay = `${s.name} ${s.category} ${s.description}`.toLowerCase();
      const qOk = !query || query.split(/\s+/).every((w) => hay.includes(w));
      const cOk = !category || s.category.toLowerCase() === category;
      return qOk && cOk;
    }).map((s) => ({ ...s }));
    return { ok: true, count: results.length, results: results.slice(0, 20) };
  }

  getService(args) {
    const service = SERVICES.find((s) => s.id === args?.id);
    if (!service) {
      return { ok: false, reason: `There is no service with id "${args?.id}". Use an id from the list.` };
    }
    return { ok: true, service: { ...service } };
  }

  checkBooking(details) {
    const service = SERVICES.find((s) => s.id === details?.serviceId);
    if (!service) {
      return { ok: false, reason: `There is no service with id "${details?.serviceId}".`, field: "serviceId" };
    }
    const ownerName = String(details?.ownerName ?? "").trim();
    if (!ownerName) {
      return { ok: false, reason: "Please give the owner's name.", field: "ownerName" };
    }
    if (ownerName.length > 120) {
      return { ok: false, reason: "The name is too long (120 characters at most).", field: "ownerName" };
    }
    const email = String(details?.email ?? "").trim();
    if (!email) {
      return { ok: false, reason: "Please give an email address for the demo record.", field: "email" };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, reason: "That email address does not look complete. Check it and try again.", field: "email" };
    }
    const session = upcomingSessions().find((s) => s.date === details?.sessionDate);
    if (!session) {
      return { ok: false, reason: "Choose one of the listed session dates (the next four session Saturdays).", field: "sessionDate" };
    }
    if (details?.expectedVersion !== this.version) {
      return { ok: false, reason: "The page changed since you read it. Read the café state again and retry.", field: "expectedVersion" };
    }
    return { ok: true, serviceId: service.id, serviceName: service.name, ownerName, email, sessionDate: session.date, sessionWeekday: session.weekday, bring: service.bring };
  }

  book(details) {
    const check = this.checkBooking(details);
    if (!check.ok) {
      return check;
    }
    const seq = String(this.bookings.length + 1).padStart(3, "0");
    const reference = `RC-DEMO-${iso(new Date()).replace(/-/g, "")}-${seq}`;
    const record = {
      reference,
      serviceId: check.serviceId,
      serviceName: check.serviceName,
      ownerName: check.ownerName,
      email: check.email,
      sessionDate: check.sessionDate,
      demo: true,
    };
    this.bookings.push(record);
    this.lastBooking = record;
    this.version += 1;
    App.showBookingResult(record);
    return { ok: true, ...record, note: "This is a demo: nothing was sent to the repair café." };
  }

  static renderCafe() {
    const about = document.querySelector("#cafe-about");
    if (about) {
      about.textContent = CAFE.about;
    }
    const where = document.querySelector("#cafe-location");
    if (where) {
      where.textContent = `${CAFE.location} · ${CAFE.sessions} · ${CAFE.contact}`;
    }
    const rules = document.querySelector("#cafe-rules");
    if (rules) {
      rules.textContent = "";
      for (const line of CAFE.rules) {
        const li = document.createElement("li");
        li.textContent = line;
        rules.append(li);
      }
    }
    const sessions = document.querySelector("#cafe-sessions");
    if (sessions) {
      sessions.textContent = "";
      for (const s of upcomingSessions()) {
        const li = document.createElement("li");
        li.textContent = `${s.weekday} (${s.date})`;
        sessions.append(li);
      }
    }
  }

  static renderServices() {
    const list = document.querySelector("#services");
    if (!list) {
      return;
    }
    list.textContent = "";
    for (const s of SERVICES) {
      const card = document.createElement("article");
      card.className = "service";
      card.id = `service-${s.id}`;
      const h3 = document.createElement("h3");
      h3.textContent = s.name;
      const cat = document.createElement("p");
      cat.className = "service-cat";
      cat.textContent = s.category;
      const desc = document.createElement("p");
      desc.textContent = s.description;
      const bring = document.createElement("p");
      bring.className = "service-meta";
      bring.textContent = `Bring: ${s.bring} · Bench: ${s.fixer}`;
      card.append(h3, cat, desc, bring);
      list.append(card);
    }
  }

  static fillServiceSelect() {
    const select = document.querySelector("#book-service");
    if (!select) {
      return;
    }
    while (select.firstChild) {
      select.removeChild(select.firstChild);
    }
    for (const s of SERVICES) {
      const option = document.createElement("option");
      option.value = s.id;
      option.textContent = s.name;
      select.append(option);
    }
  }

  static fillSessionSelect() {
    const select = document.querySelector("#book-session");
    if (!select) {
      return;
    }
    while (select.firstChild) {
      select.removeChild(select.firstChild);
    }
    for (const s of upcomingSessions()) {
      const option = document.createElement("option");
      option.value = s.date;
      option.textContent = s.weekday;
      select.append(option);
    }
  }

  static wireForm() {
    const form = document.querySelector("#book-form");
    if (!form) {
      return;
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const details = {
        serviceId: document.querySelector("#book-service")?.value ?? "",
        ownerName: document.querySelector("#book-name")?.value ?? "",
        email: document.querySelector("#book-email")?.value ?? "",
        sessionDate: document.querySelector("#book-session")?.value ?? "",
        expectedVersion: App.page.version,
      };
      const result = App.page.book(details);
      const note = document.querySelector("#book-note");
      if (note) {
        note.textContent = result.ok
          ? `Demo booking recorded: ${result.reference}. Nothing was sent to the repair café.`
          : result.reason;
      }
    });
  }

  static showBookingResult(record) {
    const box = document.querySelector("#book-result");
    if (!box) {
      return;
    }
    box.hidden = false;
    box.textContent = `${record.serviceName} booked for ${record.ownerName} on ${record.sessionDate} — reference ${record.reference}. Demo only; nothing was sent.`;
  }
}

if (typeof document !== "undefined") {
  App.page = new App();
  App.page.start();
}
