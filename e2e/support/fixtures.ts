import { expect } from "@playwright/test";
import type { Deferred } from "@esfx/async-deferred";
import { test as base, createBdd } from "playwright-bdd";
import type { OrderEntity } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.types";
import { ordersGatewayName } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import { resetOrderEntitiesFactories } from "../../src/features/orders/utils/testing";
import { ServiceBridge } from "./ServiceBridge";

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

/** Answers the orders service from the scenario's orders; deletions take effect at once. */
export const answerOrdersService = (serviceBridge: ServiceBridge, orders: TestOrders): void => {
  serviceBridge.handle({
    [ordersGatewayName]: {
      getOrders: async () => orders.existing,
      deleteOrder: async (orderId) => removeOrder(orders, orderId),
      deleteItem: async (orderId, itemId) => removeItem(orders, orderId, itemId),
    },
  });
};
