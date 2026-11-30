// Reads this site shares with partner agent sites through its action bridge.
// The Repair Café may call this network; its agent runs here in a hidden frame on this
// origin and gets only this read. It never sees this visitor's demo reservations.
import { App } from "../script.js";

class BridgeActions {
  /** The exact origins allowed to call this read. */
  static CALLERS = ["https://repaircafe.pages.dev"];

  static registerActions(actions) {
    actions.register(BridgeActions.stateAction());
  }

  static stateAction() {
    return {
      name: "get_library_state",
      description: "Read the public catalogue of the Harborlight Library of Things: opening hours, membership and loan rules, the pickup window, the items with their condition, deposit and loan length, and the site's can-do and cannot-do lists. Changes nothing. Call it before answering about what the library lends.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readState,
    };
  }

  static readState() {
    return App.page.getState();
  }
}

export const registerActions = BridgeActions.registerActions;
