// Reads this site shares with partner agent sites through its action bridge.
// The Library of Things may call this network; its agent runs here in a hidden frame on
// this origin and gets only this read. It never sees this visitor's demo bookings.
import { App } from "../script.js";

class BridgeActions {
  /** The exact origins allowed to call this read. */
  static CALLERS = ["https://harborlight-2nu.pages.dev"];

  static registerActions(actions) {
    actions.register(BridgeActions.stateAction());
  }

  static stateAction() {
    return {
      name: "get_cafe_state",
      description: "Read the public facts of the Harborlight Repair Café: location, the next session dates, how it works and the rules, the repair services with what to bring, and the site's can-do and cannot-do lists. Changes nothing. Call it before answering about what the café fixes or when it meets.",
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
