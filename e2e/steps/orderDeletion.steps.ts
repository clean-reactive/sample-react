import { expect } from "@playwright/test";
import { Deferred } from "@esfx/async-deferred";
import type { DataTable } from "playwright-bdd";
import {
  makeItemEntityId,
  makeOrderEntityId,
  ordersGatewayName,
} from "../../src/features/orders/repositories/ordersRepository/ordersRepository.utils";
import { itemEntityFactory, orderEntityFactory } from "../../src/features/orders/utils/testing";
import { answerOrdersService, Given, removeOrder, Then, When } from "../support/fixtures";
import { deleteOrder, expectOrders, parseList } from "../support/ordersPage";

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
  await deleteOrder(page, orderId);
});

Then("order {string} is deleted", async ({ serviceBridge }, orderId: string) => {
  await expect
    .poll(() => serviceBridge.calls(ordersGatewayName, "deleteOrder"))
    .toEqual([[orderId]]);
});

Then("I see orders {string}", async ({ page }, orderIds: string) => {
  await expectOrders(page, orderIds);
});
