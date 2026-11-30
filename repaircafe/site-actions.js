// Registers Harborlight Repair Café's operations with the agent runtime.
// Only the names in "actions.agentTools" become model tools, called website_<name>.
// Every action wraps a method on App.page, so the page's form and the agent share rules.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.searchAction());
    actions.register(SiteActions.getServiceAction());
    actions.register(SiteActions.bookAction());
  }

  static readStateAction() {
    return {
      name: "get_cafe_state",
      description: "Read the repair café's own facts (location, session dates, how it works and its rules, contact), the services with what to bring, the demo bookings made in this tab, and the site's can-do and cannot-do lists. Call it before answering about sessions, rules, services or the café itself, and again in each turn that needs current data.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static searchAction() {
    return {
      name: "search_services",
      description: "Search the repair services by words in a service's name, category or description, and optionally by exact category. Returns matching benches and what to bring. Changes nothing. Call it when the visitor names an item or a kind of repair.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: { type: "string", maxLength: 120, description: "Words to look for, from the visitor's request, such as kettle, zip or bike." },
          category: { type: "string", maxLength: 40, description: "An exact category from get_cafe_state, such as Electrical or Textiles." },
        },
      },
      execute: (args) => App.page.searchServices(args),
    };
  }

  static getServiceAction() {
    return {
      name: "get_service",
      description: "Return one repair service by id: name, category, description, what to bring and which bench runs it. Changes nothing. Call it after search_services or get_cafe_state gives the id.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", enum: App.page.catalogIds(), description: "A service id from search_services or get_cafe_state." },
        },
      },
      execute: (args) => App.page.getService(args),
    };
  }

  static bookAction() {
    return {
      name: "book_repair_slot",
      description: "Record a DEMO repair booking in this tab for one service and one of the listed session dates: service id, owner name, email and a session date. Nothing is sent and no payment is taken — this is a demonstration. Ask for any missing detail first. In the turn you call it, first call get_cafe_state and use its version and session list. The browser asks the visitor to confirm, and the site refuses a stale expectedVersion. Returns a demo reference, or ok false with a reason.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["serviceId", "ownerName", "email", "sessionDate", "expectedVersion"],
        properties: {
          serviceId: { type: "string", enum: App.page.catalogIds(), description: "The service id to book." },
          ownerName: { type: "string", maxLength: 120, description: "The owner's name, given by the visitor." },
          email: { type: "string", maxLength: 200, description: "An email address for the demo record, given by the visitor." },
          sessionDate: { type: "string", maxLength: 10, description: "One of the session dates as YYYY-MM-DD from get_cafe_state." },
          expectedVersion: { type: "integer", minimum: 0, description: "The café version from get_cafe_state in this turn." },
        },
      },
      execute: (args) => App.page.book(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
