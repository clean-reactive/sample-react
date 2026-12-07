import { expect, type Page } from "@playwright/test";
import { Deferred } from "@esfx/async-deferred";
import type { DataTable } from "playwright-bdd";
import type { OrderEntity } from "../../src/features/orders/repositories/ordersRepository/ordersRepository.types";
import {
  makeItemEntityId,
  makeOrderEntityId,
} from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import { itemEntityFactory, orderEntityFactory } from "../../src/features/orders/utils/testing";
import {
  Given,
  ordersServiceUrl,
  removeItem,
  Then,
  When,
  type OrdersServiceRequest,
} from "../support/fixtures";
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

Given("the following order items exist:", async ({ page, orders }, table: DataTable) => {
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

  await page.route(ordersServiceUrl("getOrders"), (route) =>
    route.fulfill({ json: { data: orders.existing } }),
  );
  await page.route(ordersServiceUrl("deleteItem"), async (route) => {
    const request: OrdersServiceRequest<"deleteItem"> = route.request().postDataJSON();
    const [orderId, itemId] = request.args;
    removeItem(orders, orderId, itemId);
    await route.fulfill({ json: {} });
  });
});

Given("deleting an item takes a while", async ({ page, orders }) => {
  // Added last, so it answers deleteItem instead of the immediate route above
  await page.route(ordersServiceUrl("deleteItem"), async (route) => {
    const request: OrdersServiceRequest<"deleteItem"> = route.request().postDataJSON();
    const [orderId, itemId] = request.args;
    orders.pendingDeletion = new Deferred<void>();
    try {
      await orders.pendingDeletion.promise;
      removeItem(orders, orderId, itemId);
      await route.fulfill({ json: {} });
    } catch (error) {
      await route.fulfill({ status: 400, json: { error: { message: (error as Error).message } } });
    }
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
  async ({ orders }, itemId: string, orderId: string) => {
    const remainingItemIds = () =>
      orders.existing.find((order) => order.id === orderId)?.itemEntities.map((item) => item.id);
    await expect.poll(remainingItemIds).not.toContain(itemId);
  },
);

Then(
  "order {string} (still )has items {string}",
  async ({ page }, orderId: string, itemIds: string) => {
    const expectedItemIds = itemIds.split(",").map((itemId) => itemId.trim());
    await expect(orderCard(page, orderId).getByTestId(orderItemIdTestId)).toHaveText(
      expectedItemIds,
    );
  },
);
