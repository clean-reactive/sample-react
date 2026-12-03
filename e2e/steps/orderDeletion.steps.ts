import { expect } from "@playwright/test";
import { Deferred } from "@esfx/async-deferred";
import type { DataTable } from "playwright-bdd";
import {
  makeItemEntityId,
  makeOrderEntityId,
} from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import { itemEntityFactory, orderEntityFactory } from "../../src/features/orders/utils/testing";
import {
  deleteOrderButtonTestId,
  orderIdTestId,
  orderTestId,
} from "../../src/features/orders/testIds";
import {
  Given,
  ordersServiceUrl,
  removeOrder,
  Then,
  When,
  type OrdersServiceRequest,
} from "../support/fixtures";

const parseList = (list: string): string[] =>
  list
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

Given("the following orders exist:", async ({ page, orders }, table: DataTable) => {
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

  await page.route(ordersServiceUrl("getOrders"), (route) =>
    route.fulfill({ json: { data: orders.existing } }),
  );
  await page.route(ordersServiceUrl("deleteOrder"), async (route) => {
    const request: OrdersServiceRequest<"deleteOrder"> = route.request().postDataJSON();
    const [orderId] = request.args;
    removeOrder(orders, orderId);
    await route.fulfill({ json: {} });
  });
});

Given("deleting an order takes a while", async ({ page, orders }) => {
  // Added last, so it answers deleteOrder instead of the immediate route above
  await page.route(ordersServiceUrl("deleteOrder"), async (route) => {
    const request: OrdersServiceRequest<"deleteOrder"> = route.request().postDataJSON();
    const [orderId] = request.args;
    orders.pendingDeletion = new Deferred<void>();
    try {
      await orders.pendingDeletion.promise;
      removeOrder(orders, orderId);
      await route.fulfill({ json: {} });
    } catch (error) {
      await route.fulfill({ status: 400, json: { error: { message: (error as Error).message } } });
    }
  });
});

When("I delete order {string}", async ({ page }, orderId: string) => {
  const card = page.getByTestId(orderTestId).filter({
    has: page.getByTestId(orderIdTestId).and(page.getByText(orderId, { exact: true })),
  });
  await card.getByTestId(deleteOrderButtonTestId).click();
});

Then("order {string} is deleted", async ({ orders }, orderId: string) => {
  await expect.poll(() => orders.existing.map((order) => order.id)).not.toContain(orderId);
});

Then("I see orders {string}", async ({ page }, orderIds: string) => {
  await expect(page.getByTestId(orderIdTestId)).toHaveText(parseList(orderIds));
});
