import { expect } from "@playwright/test";
import type { Deferred } from "@esfx/async-deferred";
import { test as base, createBdd } from "playwright-bdd";
import type {
  OrderEntity,
  OrdersGateway,
} from "../../src/features/orders/repositories/ordersRepository/ordersRepository.types";
import { ordersGatewayName } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import { resetOrderEntitiesFactories } from "../../src/features/orders/utils/testing";
import { serviceBridgePath } from "../../src/utils/testing/serviceBridge/serviceBridge.constants";
import { ServiceBridge } from "./ServiceBridge";

type OrdersServiceMethod = keyof OrdersGateway;

/**
 * Body of the app's bridged call to an orders service method, typed after the real
 * gateway method, e.g. `OrdersServiceRequest<"deleteItem">` has `args: [orderId, itemId]`.
 */
export type OrdersServiceRequest<M extends OrdersServiceMethod> = {
  args: Parameters<OrdersGateway[M]>;
};

/** What the scenario says about orders: which exist, and which deletion is still in progress. */
export interface TestOrders {
  existing: OrderEntity[];
  pendingDeletion?: Deferred<void>;
}

/** The test answers the services with entities; everything in front of them runs for real. */
export const test = base.extend<{
  serviceBridge: ServiceBridge;
  orders: TestOrders;
}>({
  serviceBridge: async ({ page }, use) => {
    const bridge = new ServiceBridge();
    await bridge.install(page);
    await use(bridge);
    expect(bridge.problems, "service bridge problems").toEqual([]);
  },
  orders: async ({}, use) => {
    resetOrderEntitiesFactories();
    await use({ existing: [] });
  },
});

export const { Given, When, Then } = createBdd(test);

export const removeOrder = (orders: TestOrders, orderId: string): void => {
  orders.existing = orders.existing.filter((order) => order.id !== orderId);
};

export const removeItem = (orders: TestOrders, orderId: string, itemId: string): void => {
  orders.existing = orders.existing.map((order) =>
    order.id === orderId
      ? { ...order, itemEntities: order.itemEntities.filter((item) => item.id !== itemId) }
      : order,
  );
};

/** URL the app's bridged orders service posts a method call to, for `page.route()`. */
export const ordersServiceUrl = (method: OrdersServiceMethod): string =>
  `**/${serviceBridgePath}/${ordersGatewayName}/${method}`;
