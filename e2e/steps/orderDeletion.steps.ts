import { expect } from "@playwright/test";
import { Deferred } from "@esfx/async-deferred";
import type { DataTable } from "playwright-bdd";
import {
  makeItemEntityId,
  makeOrderEntityId,
  ordersGatewayName,
} from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import { itemEntityFactory, orderEntityFactory } from "../../src/features/orders/utils/testing";
import {
  deleteOrderButtonTestId,
  orderIdTestId,
  orderTestId,
} from "../../src/features/orders/testIds";
import { answerOrdersService, Given, removeOrder, Then, When } from "../support/fixtures";

const parseList = (list: string): string[] =>
  list
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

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
  answerOrdersService(serviceBridge, orders);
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
  const card = page.getByTestId(orderTestId).filter({
    has: page.getByTestId(orderIdTestId).and(page.getByText(orderId, { exact: true })),
  });
  await card.getByTestId(deleteOrderButtonTestId).click();
});

Then("order {string} is deleted", async ({ serviceBridge }, orderId: string) => {
  await expect
    .poll(() => serviceBridge.calls(ordersGatewayName, "deleteOrder"))
    .toEqual([[orderId]]);
});

Then("I see orders {string}", async ({ page }, orderIds: string) => {
  await expect(page.getByTestId(orderIdTestId)).toHaveText(parseList(orderIds));
});
