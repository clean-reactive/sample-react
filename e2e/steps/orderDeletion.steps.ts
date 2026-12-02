import { expect } from "@playwright/test";
import { Deferred } from "@esfx/async-deferred";
import { test as base, createBdd, type DataTable } from "playwright-bdd";
import type { OrderEntity } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.types";
import {
  makeItemEntityId,
  makeOrderEntityId,
  ordersGatewayName,
} from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import {
  itemEntityFactory,
  orderEntityFactory,
  resetOrderEntitiesFactories,
} from "../../src/features/orders/utils/testing";
import { serviceBridgeParam } from "../../src/utils/testing/serviceBridge/serviceBridge.constants";
import {
  deleteOrder,
  expectOrders,
  expectStatus,
  expectTotalQuantity,
  parseList,
} from "../support/ordersPage";
import { ServiceBridge, ServiceError } from "../support/ServiceBridge";

/** What the scenario says about orders: which exist, and which deletion is still in progress. */
interface TestOrders {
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

const { Given, When, Then } = createBdd(test);

const removeOrder = (orders: TestOrders, orderId: string): void => {
  orders.existing = orders.existing.filter((order) => order.id !== orderId);
};

Given("the following orders exist:", ({ serviceBridge, orders }, table: DataTable) => {
  orders.existing = table.hashes().map((row) =>
    orderEntityFactory.item({
      id: makeOrderEntityId(row.order),
      userId: row.user,
      itemEntities: parseList(row.quantities).map((quantity, index) =>
        itemEntityFactory.item({
          id: makeItemEntityId(`${row.order}-${index + 1}`),
          productId: `product-${row.order}-${index + 1}`,
          quantity: Number(quantity),
        }),
      ),
    }),
  );
  serviceBridge.handle({
    [ordersGatewayName]: {
      getOrders: async () => orders.existing,
      deleteOrder: async (orderId) => removeOrder(orders, orderId),
    },
  });
});

Given("I am on the orders page", async ({ page }) => {
  await page.goto(`/?${serviceBridgeParam}`);
  await expectStatus(page, "idle");
});

Given("deleting an order takes a while", ({ serviceBridge, orders }) => {
  serviceBridge.handle({
    [ordersGatewayName]: {
      deleteOrder: async (orderId) => {
        orders.pendingDeletion = new Deferred<void>();
        await orders.pendingDeletion.promise;
        removeOrder(orders, orderId);
      },
    },
  });
});

When("I delete order {string}", async ({ page }, orderId: string) => {
  await deleteOrder(page, orderId);
});

When("the deletion completes", async ({ orders }) => {
  await expect.poll(() => orders.pendingDeletion).toBeDefined();
  orders.pendingDeletion!.resolve();
});

When("the deletion fails", async ({ orders }) => {
  await expect.poll(() => orders.pendingDeletion).toBeDefined();
  orders.pendingDeletion!.reject(new ServiceError("Order deletion failed"));
});

Then("order {string} is deleted", async ({ serviceBridge }, orderId: string) => {
  await expect
    .poll(() => serviceBridge.calls(ordersGatewayName, "deleteOrder"))
    .toEqual([[orderId]]);
});

Then("I see orders {string}", async ({ page }, orderIds: string) => {
  await expectOrders(page, orderIds);
});

Then("the total quantity is {int}", async ({ page }, quantity: number) => {
  await expectTotalQuantity(page, quantity);
});

Then("the orders are up to date", async ({ page }) => {
  await expectStatus(page, "idle");
});

Then("the orders are being updated", async ({ page }) => {
  await expectStatus(page, "mutating");
});
