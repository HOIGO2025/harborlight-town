// Harborlight Library of Things — page script.
// One page object, App.page, holds the tool catalogue, the loan rules and the demo
// reservation form. The page's own form and the agent's actions call the same methods,
// so both follow one set of rules. Harborlight is a fictional town, like the other
// examples; nothing here describes a real lending library.

/** The lending library's own facts. */
export const LIBRARY = {
  name: "Harborlight Library of Things",
  town: "Harborlight",
  tagline: "Borrow the tools. Keep the skills.",
  about: "A community lending library in Harborlight. Residents borrow tools, kitchen kit and camping gear for a week at a time instead of buying them, so a household needs less storage and less money to get a job done.",
  location: "12 Netmender's Row, Harborlight",
  hours: [
    "Tuesday–Friday: 10:00–18:00",
    "Saturday: 10:00–14:00",
    "Closed Sunday and Monday",
  ],
  membership: "Free for Harborlight residents. Bring proof of address once; borrowing is then open to the household.",
  loanRules: [
    "Up to 3 items at a time, 7 days each, renewable once if nobody is waiting.",
    "Most items have no deposit; a few take a refundable deposit, shown on the item.",
    "Return by the due date during opening hours. Late returns pause borrowing for a week.",
  ],
  contact: "Ask at the desk on Netmender's Row, or call the number on the door. There is no online payment.",
  note: "Demo site: reservations are recorded in this browser tab only and are not sent anywhere.",
};

/** The catalogue. Each item is a real lending record in this demo. */
export const TOOLS = [
  { id: "cordless-drill", name: "Cordless drill", category: "Woodworking", description: "18V drill with two batteries, a charger and a 24-piece bit set.", condition: "Good", deposit: "None", loanDays: 7 },
  { id: "circular-saw", name: "Circular saw", category: "Woodworking", description: "7¼-inch saw with a fresh general-purpose blade and a rip fence.", condition: "Good", deposit: "None", loanDays: 7 },
  { id: "orbital-sander", name: "Orbital sander", category: "Woodworking", description: "Random-orbit sander with a stack of 120- and 240-grit sheets.", condition: "Fair", deposit: "None", loanDays: 7 },
  { id: "hedge-trimmer", name: "Cordless hedge trimmer", category: "Garden", description: "60 cm blade, one battery, about 50 minutes of running time.", condition: "Good", deposit: "None", loanDays: 7 },
  { id: "wheelbarrow", name: "Wheelbarrow", category: "Garden", description: "Steel tray, pneumatic tyre, folds for storage.", condition: "Fair", deposit: "None", loanDays: 7 },
  { id: "pressure-washer", name: "Pressure washer", category: "Cleaning", description: "Compact electric washer with patio and car nozzles and a 6 m hose.", condition: "Good", deposit: "$20 refundable", loanDays: 7 },
  { id: "folding-table", name: "Folding table (6 ft)", category: "Events", description: "Seats six; folds flat and fits a car boot.", condition: "Good", deposit: "None", loanDays: 7 },
  { id: "stepladder", name: "Stepladder (8 ft)", category: "Home", description: "Aluminium step ladder with a tool tray on top.", condition: "Good", deposit: "None", loanDays: 7 },
  { id: "stand-mixer", name: "Stand mixer", category: "Kitchen", description: "4.8 L bowl, dough hook, whisk and paddle. Hand-wash the bowl.", condition: "Good", deposit: "$10 refundable", loanDays: 7 },
  { id: "food-dehydrator", name: "Food dehydrator", category: "Kitchen", description: "Six trays with adjustable thermostat; good for herbs and fruit.", condition: "Good", deposit: "None", loanDays: 7 },
  { id: "tent-4p", name: "Four-person tent", category: "Camping", description: "Three-season dome tent, footprint and repair patch included.", condition: "Good", deposit: "$40 refundable", loanDays: 7 },
  { id: "sewing-machine", name: "Sewing machine", category: "Crafts", description: "Mechanical machine with a foot pedal and a box of bobbins and needles.", condition: "Fair", deposit: "None", loanDays: 7 },
  { id: "projector", name: "Portable projector", category: "Events", description: "HD projector with an HDMI cable and a small tripod screen.", condition: "Good", deposit: "$30 refundable", loanDays: 7 },
  { id: "stud-finder", name: "Stud finder", category: "Home", description: "Detects studs, metal and live wires; takes one 9V battery.", condition: "Good", deposit: "None", loanDays: 7 },
];

/** The bookable window, in days from today. */
export const BOOKING_WINDOW_DAYS = 14;

/**
 * The one page object. Its methods validate their whole input before changing anything,
 * and return {ok:false, reason, field} instead of throwing.
 */
export class App {
  constructor() {
    this.reservations = [];
    this.lastReservation = null;
    this.version = 0;
  }

  /** Render the catalogue, the categories and the booking form, then wire the form. */
  start() {
    App.renderLibrary();
    App.renderCategories();
    App.renderTools();
    App.fillToolSelect();
    App.wireForm();
  }

  // ----- helpers -----

  /** Today at local midnight. @return {Date} */
  static today() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  /** Format a Date as YYYY-MM-DD. @param {Date} d @return {string} */
  static iso(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  /** A date and its weekday, for the model. @param {Date} d @return {string} */
  static describeDate(d) {
    const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
    const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
    return `${weekday}, ${month} ${d.getDate()}, ${d.getFullYear()}`;
  }

  /** Is the library closed on this date? @param {Date} d @return {boolean} */
  static closedOn(d) {
    // Closed Sunday (0) and Monday (1).
    return d.getDay() === 0 || d.getDay() === 1;
  }

  /** Is an item currently reserved in this tab? @param {string} id @return {boolean} */
  isReserved(id) {
    return this.reservations.some((r) => r.toolId === id);
  }

  // ----- read operations -----

  /**
   * Return a fresh, plain copy of the library's facts, the catalogue and the state.
   * @return {object}
   */
  getState() {
    const today = App.today();
    const windowEnd = new Date(today);
    windowEnd.setDate(windowEnd.getDate() + BOOKING_WINDOW_DAYS);
    return {
      library: {
        ...LIBRARY,
        hours: [...LIBRARY.hours],
        loanRules: [...LIBRARY.loanRules],
      },
      today: { date: App.iso(today), weekday: App.describeDate(today) },
      bookingWindow: {
        from: App.iso(today),
        fromWeekday: App.describeDate(today),
        through: App.iso(windowEnd),
        throughWeekday: App.describeDate(windowEnd),
        closedDays: "Closed Sunday and Monday; choose another pickup day.",
      },
      version: this.version,
      categories: App.categories(),
      tools: TOOLS.map((t) => ({ ...t, available: !this.isReserved(t.id) })),
      reservationCount: this.reservations.length,
      lastReservation: this.lastReservation ? { ...this.lastReservation } : null,
      canDo: [
        "search the catalogue by word or category",
        "read one item's description, condition, deposit and loan length",
        "check whether an item is available in this tab",
        "record a demo reservation for a member in this tab",
      ],
      cannotDo: [
        "take payment or a deposit",
        "send, confirm or cancel a real reservation",
        "renew or extend a loan, or return an item",
        "change a member's account",
        "hold an item beyond the demo reservation in this tab",
      ],
    };
  }

  /** The distinct categories, in catalogue order. @return {string[]} */
  static categories() {
    const seen = [];
    for (const tool of TOOLS) {
      if (!seen.includes(tool.category)) {
        seen.push(tool.category);
      }
    }
    return seen;
  }

  /** The catalogue ids, for an enum the model cannot invent. @return {string[]} */
  catalogIds() {
    return TOOLS.map((t) => t.id);
  }

  /**
   * Search the catalogue by words and/or category.
   * @param {{query?: string, category?: string}} args
   * @return {{ok: true, count: number, results: object[]}|{ok: false, reason: string}}
   */
  searchTools(args) {
    const query = String(args?.query ?? "").trim().toLowerCase();
    const category = String(args?.category ?? "").trim().toLowerCase();
    if (!query && !category) {
      return { ok: false, reason: "Give a word to search for, or a category." };
    }
    const results = TOOLS.filter((t) => {
      const haystack = `${t.name} ${t.category} ${t.description}`.toLowerCase();
      const queryOk = !query || query.split(/\s+/).every((w) => haystack.includes(w));
      const categoryOk = !category || t.category.toLowerCase() === category;
      return queryOk && categoryOk;
    }).map((t) => ({ ...t, available: !this.isReserved(t.id) }));
    return { ok: true, count: results.length, results: results.slice(0, 20) };
  }

  /**
   * Return one item by id.
   * @param {{id: string}} args
   * @return {{ok: true, tool: object}|{ok: false, reason: string}}
   */
  getTool(args) {
    const tool = TOOLS.find((t) => t.id === args?.id);
    if (!tool) {
      return { ok: false, reason: `There is no item with id "${args?.id}". Use an id from the catalogue.` };
    }
    return { ok: true, tool: { ...tool, available: !this.isReserved(tool.id) } };
  }

  // ----- the demo reservation (irreversible) -----

  /**
   * Check a reservation without changing anything. The dialog calls it first.
   * @param {object} details
   * @return {object}
   */
  checkReservation(details) {
    const tool = TOOLS.find((t) => t.id === details?.toolId);
    if (!tool) {
      return { ok: false, reason: `There is no item with id "${details?.toolId}".`, field: "toolId" };
    }
    if (this.isReserved(tool.id)) {
      return { ok: false, reason: `${tool.name} is already reserved in this tab. Choose another item or another day.`, field: "toolId" };
    }
    const memberName = String(details?.memberName ?? "").trim();
    if (!memberName) {
      return { ok: false, reason: "Please give the member's name.", field: "memberName" };
    }
    if (memberName.length > 120) {
      return { ok: false, reason: "The name is too long (120 characters at most).", field: "memberName" };
    }
    const email = String(details?.email ?? "").trim();
    if (!email) {
      return { ok: false, reason: "Please give an email address for the demo record.", field: "email" };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, reason: "That email address does not look complete. Check it and try again.", field: "email" };
    }
    const pickupRaw = String(details?.pickupDate ?? "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(pickupRaw)) {
      return { ok: false, reason: "Give the pickup date as YYYY-MM-DD, such as 2026-12-02.", field: "pickupDate" };
    }
    const pickup = new Date(`${pickupRaw}T00:00:00`);
    if (Number.isNaN(pickup.getTime())) {
      return { ok: false, reason: "That pickup date is not a real date. Give it as YYYY-MM-DD.", field: "pickupDate" };
    }
    const today = App.today();
    if (pickup < today) {
      return { ok: false, reason: "The pickup date is in the past. Choose today or a later day.", field: "pickupDate" };
    }
    const windowEnd = new Date(today);
    windowEnd.setDate(windowEnd.getDate() + BOOKING_WINDOW_DAYS);
    if (pickup > windowEnd) {
      return { ok: false, reason: `The pickup date is more than ${BOOKING_WINDOW_DAYS} days ahead. Choose a day up to ${App.iso(windowEnd)}.`, field: "pickupDate" };
    }
    if (App.closedOn(pickup)) {
      return { ok: false, reason: `The library is closed on ${App.describeDate(pickup)}. Choose a day it is open (Tuesday–Saturday).`, field: "pickupDate" };
    }
    if (details?.expectedVersion !== this.version) {
      return { ok: false, reason: "The page changed since you read it. Read the library state again and retry.", field: "expectedVersion" };
    }
    const due = new Date(pickup);
    due.setDate(due.getDate() + tool.loanDays);
    return {
      ok: true,
      toolId: tool.id,
      toolName: tool.name,
      memberName,
      email,
      pickupDate: App.iso(pickup),
      pickupWeekday: App.describeDate(pickup),
      dueDate: App.iso(due),
      dueWeekday: App.describeDate(due),
      deposit: tool.deposit,
    };
  }

  /**
   * Record a demo reservation in this tab. Nothing is sent anywhere.
   * @param {object} details
   * @return {object}
   */
  reserve(details) {
    const check = this.checkReservation(details);
    if (!check.ok) {
      return check;
    }
    const seq = String(this.reservations.length + 1).padStart(3, "0");
    const reference = `HL-DEMO-${App.iso(App.today()).replace(/-/g, "")}-${seq}`;
    const record = {
      reference,
      toolId: check.toolId,
      toolName: check.toolName,
      memberName: check.memberName,
      email: check.email,
      pickupDate: check.pickupDate,
      dueDate: check.dueDate,
      deposit: check.deposit,
      demo: true,
    };
    this.reservations.push(record);
    this.lastReservation = record;
    this.version += 1;
    App.renderTools();
    App.fillToolSelect();
    App.showReservationResult(record);
    return { ok: true, ...record, note: "This is a demo: nothing was sent to the library." };
  }

  // ----- rendering -----

  static renderLibrary() {
    const hours = document.querySelector("#library-hours");
    if (hours) {
      hours.textContent = "";
      for (const line of LIBRARY.hours) {
        const li = document.createElement("li");
        li.textContent = line;
        hours.append(li);
      }
    }
    const rules = document.querySelector("#loan-rules");
    if (rules) {
      rules.textContent = "";
      for (const line of LIBRARY.loanRules) {
        const li = document.createElement("li");
        li.textContent = line;
        rules.append(li);
      }
    }
    const about = document.querySelector("#library-about");
    if (about) {
      about.textContent = LIBRARY.about;
    }
    const where = document.querySelector("#library-location");
    if (where) {
      where.textContent = `${LIBRARY.location} · ${LIBRARY.contact}`;
    }
  }

  static renderCategories() {
    const list = document.querySelector("#categories");
    if (!list) {
      return;
    }
    list.textContent = "";
    for (const category of App.categories()) {
      const li = document.createElement("li");
      li.textContent = category;
      list.append(li);
    }
  }

  static renderTools() {
    const list = document.querySelector("#tools");
    if (!list) {
      return;
    }
    list.textContent = "";
    for (const tool of TOOLS) {
      const available = !App.page.isReserved(tool.id);
      const card = document.createElement("article");
      card.className = "tool";
      card.id = `tool-${tool.id}`;
      const h3 = document.createElement("h3");
      h3.textContent = tool.name;
      const cat = document.createElement("p");
      cat.className = "tool-cat";
      cat.textContent = tool.category;
      const desc = document.createElement("p");
      desc.textContent = tool.description;
      const meta = document.createElement("p");
      meta.className = "tool-meta";
      meta.textContent = `Condition: ${tool.condition} · Deposit: ${tool.deposit} · Loan: ${tool.loanDays} days`;
      const status = document.createElement("p");
      status.className = available ? "status available" : "status unavailable";
      status.textContent = available ? "Available" : "Reserved in this tab";
      card.append(h3, cat, desc, meta, status);
      list.append(card);
    }
  }

  static fillToolSelect() {
    const select = document.querySelector("#reserve-tool");
    if (!select) {
      return;
    }
    while (select.firstChild) {
      select.removeChild(select.firstChild);
    }
    for (const tool of TOOLS) {
      if (App.page.isReserved(tool.id)) {
        continue;
      }
      const option = document.createElement("option");
      option.value = tool.id;
      option.textContent = tool.name;
      select.append(option);
    }
  }

  static wireForm() {
    const form = document.querySelector("#reserve-form");
    if (!form) {
      return;
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const details = {
        toolId: document.querySelector("#reserve-tool")?.value ?? "",
        memberName: document.querySelector("#reserve-name")?.value ?? "",
        email: document.querySelector("#reserve-email")?.value ?? "",
        pickupDate: document.querySelector("#reserve-date")?.value ?? "",
        expectedVersion: App.page.version,
      };
      const result = App.page.reserve(details);
      const note = document.querySelector("#reserve-note");
      if (note) {
        note.textContent = result.ok
          ? `Demo reservation recorded: ${result.reference}. Nothing was sent to the library.`
          : result.reason;
      }
    });
  }

  static showReservationResult(record) {
    const box = document.querySelector("#reserve-result");
    if (!box) {
      return;
    }
    box.hidden = false;
    box.textContent = `${record.toolName} reserved for ${record.memberName}, pickup ${record.pickupDate}, due ${record.dueDate} — reference ${record.reference}. Demo only; nothing was sent.`;
  }
}

// The page loads this module, so make the one page object and start it.
if (typeof document !== "undefined") {
  App.page = new App();
  App.page.start();
}
