// Registers Harborlight Library of Things' operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Every action wraps a method on App.page, the page object script.js exports, so the
// assistant and the page's own form share one set of rules and one page state.
import { App } from "./script.js";

/**
 * Describes the library's catalogue, its loan rules and the demo reservation.
 *
 * The runtime checks arguments against inputSchema before execute runs, and asks the
 * visitor to confirm "irreversible" actions first. Operations refuse bad input by
 * returning {ok: false, reason} and change nothing then.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   * @param {{register: Function}} actions The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.searchAction());
    actions.register(SiteActions.getToolAction());
    actions.register(SiteActions.reserveAction());
  }

  /** The read action that returns the library's facts and state. @return {object} */
  static readStateAction() {
    return {
      name: "get_library_state",
      description: "Read the library's own facts (location, opening hours, membership and loan rules, contact), today's date, the pickup window and its closed days, the catalogue with availability in this tab, the demo reservations made here, and the site's can-do and cannot-do lists. Call it before answering about opening hours, membership, loans, availability or the library itself, and again in each turn that needs current data.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.readState,
    };
  }

  /** @return {object} The page state as plain JSON data. */
  static readState() {
    return App.page.getState();
  }

  /** The read action that searches the catalogue. @return {object} */
  static searchAction() {
    return {
      name: "search_tools",
      description: "Search the catalogue by words in an item's name, category or description, and optionally by exact category. Returns matching items with their condition, deposit and availability. Changes nothing. Call it when the visitor asks what the library lends or names a job or an item.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: {
            type: "string",
            maxLength: 120,
            description: "Words to look for, from the visitor's request, such as drill, camping or bake. Leave it out to browse a whole category.",
          },
          category: {
            type: "string",
            maxLength: 40,
            description: "An exact category from get_library_state, such as Kitchen or Garden. Leave it out to search all items.",
          },
        },
      },
      execute: SiteActions.search,
    };
  }

  /** @param {object} args @return {object} */
  static search(args) {
    return App.page.searchTools(args);
  }

  /** The read action that returns one item by id. @return {object} */
  static getToolAction() {
    return {
      name: "get_tool",
      description: "Return one catalogue item by its id: name, category, description, condition, deposit, loan length and availability in this tab. Changes nothing. Call it after search_tools or get_library_state gives the id.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: {
            type: "string",
            enum: App.page.catalogIds(),
            description: "An item id from search_tools or get_library_state.",
          },
        },
      },
      execute: SiteActions.getTool,
    };
  }

  /** @param {{id: string}} args @return {object} */
  static getTool(args) {
    return App.page.getTool(args);
  }

  /** The irreversible demo reservation the visitor must confirm. @return {object} */
  static reserveAction() {
    return {
      name: "reserve_tool",
      description: "Record a DEMO reservation in this tab for one catalogue item: item id, member name, email and a pickup day within the next 14 days that the library is open. Nothing is sent and no deposit is taken — this is a demonstration. Ask for any missing detail first. In the turn you call it, first call get_library_state and use its version and booking window: results from earlier turns are not kept. The browser asks the visitor to confirm, and the site refuses a stale expectedVersion. Returns a demo reference, the pickup day and the due day, or ok false with a reason.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["toolId", "memberName", "email", "pickupDate", "expectedVersion"],
        properties: {
          toolId: {
            type: "string",
            enum: App.page.catalogIds(),
            description: "The item id to reserve, from search_tools, get_tool or get_library_state.",
          },
          memberName: {
            type: "string",
            maxLength: 120,
            description: "The member's name, given by the visitor.",
          },
          email: {
            type: "string",
            maxLength: 200,
            description: "An email address for the demo record, given by the visitor.",
          },
          pickupDate: {
            type: "string",
            maxLength: 10,
            description: "The pickup day as YYYY-MM-DD, from the booking window in get_library_state. Not before today, not more than 14 days ahead, and the library is open (Tuesday–Saturday).",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "The library version from get_library_state in this turn, so a reservation cannot be confirmed after the page changed.",
          },
        },
      },
      execute: SiteActions.reserve,
    };
  }

  /** @param {object} args @return {object} */
  static reserve(args) {
    return App.page.reserve(args);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
