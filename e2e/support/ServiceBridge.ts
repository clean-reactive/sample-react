import type { Page, Route } from "@playwright/test";
import {
  serviceBridgePath,
  type ServiceBridgeRequest,
  type ServiceBridgeResponse,
} from "../../src/utils/testing/serviceBridge/serviceBridge.constants";
import type { BridgedServiceName, BridgedServices } from "./bridgedServices";

/**
 * Thrown by a handler to make the call fail in the app, e.g. to test what the
 * UI does when a deletion fails. The app receives an Error with this message.
 */
export class ServiceError extends Error {
  override name = "ServiceError";
}

/**
 * The handlers a test provides, typed against the gateway interfaces the
 * services implement. A
 * test only implements the methods its scenario needs, e.g.
 * `{ orders: { getOrders: async () => [...] } }`.
 */
export type ServiceHandlers = { [N in BridgedServiceName]?: Partial<BridgedServices[N]> };

/** Method names of one service, e.g. "getOrders" | "deleteOrder" | "deleteItem". */
type MethodName<N extends BridgedServiceName> = keyof BridgedServices[N] & string;

/** Parameter types of one service method, e.g. [orderId: OrderEntityId] for deleteOrder. */
type MethodArgs<
  N extends BridgedServiceName,
  M extends MethodName<N>,
> = BridgedServices[N][M] extends (...args: infer A) => unknown ? A : never;

/** One call the app made through the bridge, as recorded for later assertions. */
interface ServiceCall {
  service: string;
  method: string;
  args: unknown[];
}

type Handler = (...args: unknown[]) => unknown;

export class ServiceBridge {
  /**
   * Mistakes in the test itself: a call that has no handler, or a handler that
   * crashed. The fixture fails the test with this list when the test ends, so
   * such a mistake is never mistaken for the app's behaviour.
   */
  readonly problems: string[] = [];
  private handlers: ServiceHandlers = {};
  private readonly recorded: ServiceCall[] = [];

  /** Starts answering every bridge request the page sends. Called once per test by the fixture. */
  async install(page: Page): Promise<void> {
    await page.route(`**/${serviceBridgePath}/*/*`, (route) => this.answer(route));
  }

  /**
   * Adds or replaces handlers. Methods not mentioned keep their previous handler,
   * so a later step can override just one method, e.g. make deleteOrder slow
   * while getOrders keeps working.
   */
  handle(next: ServiceHandlers): void {
    for (const service of Object.keys(next) as BridgedServiceName[]) {
      this.handlers[service] = { ...this.handlers[service], ...next[service] };
    }
  }

  /**
   * Arguments of every call of one method, oldest first, typed after the real
   * method. For example, `calls("orders", "deleteOrder")` returns `[["2"]]`
   * after the user deleted order 2 once.
   */
  calls<N extends BridgedServiceName, M extends MethodName<N>>(
    service: N,
    method: M,
  ): MethodArgs<N, M>[] {
    return this.recorded
      .filter((call) => call.service === service && call.method === method)
      .map((call) => call.args as MethodArgs<N, M>);
  }

  /** Handles one intercepted request: record it, run the handler, reply. */
  private async answer(route: Route): Promise<void> {
    // The URL ends in /<service>/<method>, e.g. /__service-bridge/orders/deleteOrder
    const [service, method] = new URL(route.request().url()).pathname.split("/").slice(-2);
    const { args } = route.request().postDataJSON() as ServiceBridgeRequest;
    this.recorded.push({ service, method, args });

    // The app called a method the test didn't prepare for. Reply with an error
    // so the app doesn't wait forever, and report it as a test mistake.
    const handler = this.findHandler(service, method);
    if (!handler) {
      const message = `No handler for ${service}.${method}`;
      this.problems.push(message);
      return this.fulfill(route, 501, { error: { message } });
    }

    try {
      // The handler may be async and may wait, e.g. until a step says
      // "the deletion completes". Its result goes back to the app as `data`.
      return await this.fulfill(route, 200, { data: await handler(...args) });
    } catch (error) {
      // An intended failure: the app's service call rejects with this message.
      if (error instanceof ServiceError) {
        return this.fulfill(route, 400, { error: { message: error.message } });
      }
      // Any other exception is a bug in the handler. The app still gets an
      // error, but the test fails at the end because of it.
      this.problems.push(`Handler for ${service}.${method} threw: ${String(error)}`);
      return this.fulfill(route, 500, { error: { message: "Service bridge handler failed" } });
    }
  }

  /**
   * Looks up the test's handler for `service.method`. Only properties the test
   * set itself count (`Object.hasOwn`), so a method named e.g. "toString" can't
   * accidentally pick up the function every JS object inherits.
   */
  private findHandler(service: string, method: string): Handler | undefined {
    if (!Object.hasOwn(this.handlers, service)) {
      return undefined;
    }
    const handlers: Record<string, unknown> = this.handlers[service as BridgedServiceName] ?? {};
    const handler = Object.hasOwn(handlers, method) ? handlers[method] : undefined;
    return typeof handler === "function" ? (handler as Handler) : undefined;
  }

  /** Sends the reply. The app's bridged service reads `data` or `error` from it. */
  private async fulfill(route: Route, status: number, json: ServiceBridgeResponse): Promise<void> {
    try {
      await route.fulfill({ status, json });
    } catch {
      // NOTE: the test ended and closed the page while a handler was still
      // waiting, so there is nobody left to reply to
    }
  }
}
