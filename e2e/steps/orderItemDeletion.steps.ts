import { expect } from "@playwright/test";
import { Deferred } from "@esfx/async-deferred";
import type { DataTable } from "playwright-bdd";
import type { OrderEntity } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.types";
import {
  makeItemEntityId,
  makeOrderEntityId,
  ordersGatewayName,
} from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import { itemEntityFactory, orderEntityFactory } from "../../src/features/orders/utils/testing";
import { answerOrdersService, Given, removeItem, Then, When } from "../support/fixtures";
import { deleteItem, expectOrderItems } from "../support/ordersPage";

Given("the following order items exist:", ({ serviceBridge, orders }, table: DataTable) => {
  const existing = new Map<string, OrderEntity>();
  for (const row of table.hashes()) {
    const order =
      existing.get(row.order) ??
      orderEntityFactory.item({
        id: makeOrderEntityId(row.order),
        userId: row.user,
        itemEntities: [],
      });
    order.itemEntities.push(
      itemEntityFactory.item({
        id: makeItemEntityId(row.item),
        productId: `product-${row.item}`,
        quantity: Number(row.quantity),
      }),
    );
    existing.set(row.order, order);
  }
  orders.existing = [...existing.values()];
  answerOrdersService(serviceBridge, orders);
});

Given("deleting an item takes a while", ({ serviceBridge, orders }) => {
  serviceBridge.handle({
    [ordersGatewayName]: {
      deleteItem: async (orderId, itemId) => {
        orders.pendingDeletion = new Deferred<void>();
        await orders.pendingDeletion.promise;
        removeItem(orders, orderId, itemId);
      },
    },
  });
});

When(
  "I delete item {string} from order {string}",
  async ({ page }, itemId: string, orderId: string) => {
    await deleteItem(page, orderId, itemId);
  },
);

Then(
  "item {string} of order {string} is deleted",
  async ({ serviceBridge }, itemId: string, orderId: string) => {
    await expect
      .poll(() => serviceBridge.calls(ordersGatewayName, "deleteItem"))
      .toEqual([[orderId, itemId]]);
  },
);

Then("order {string} has items {string}", async ({ page }, orderId: string, itemIds: string) => {
  await expectOrderItems(page, orderId, itemIds);
});
