import { expect, type Page } from "@playwright/test";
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
import {
  deleteItemButtonTestId,
  orderIdTestId,
  orderItemIdTestId,
  orderItemsToggleTestId,
  orderItemTestId,
  orderTestId,
} from "../../src/features/orders/testIds";

const orderCard = (page: Page, orderId: string) =>
  page.getByTestId(orderTestId).filter({
    has: page.getByTestId(orderIdTestId).and(page.getByText(orderId, { exact: true })),
  });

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
    const card = orderCard(page, orderId);
    const item = card.getByTestId(orderItemTestId).filter({
      has: page.getByTestId(orderItemIdTestId).and(page.getByText(itemId, { exact: true })),
    });
    // The items are collapsed until the user opens the order's item list
    if (!(await item.isVisible())) {
      await card.getByTestId(orderItemsToggleTestId).click();
    }
    await item.getByTestId(deleteItemButtonTestId).click();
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
  const expectedItemIds = itemIds.split(",").map((itemId) => itemId.trim());
  await expect(orderCard(page, orderId).getByTestId(orderItemIdTestId)).toHaveText(expectedItemIds);
});
